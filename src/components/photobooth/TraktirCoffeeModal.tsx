'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Heart,
  Sparkles,
  X,
} from 'lucide-react';

interface TraktirCoffeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTryAnotherFrame: () => void;
}

function PixelCoffeeCupSvg() {
  return (
    <svg
      width="60"
      height="60"
      viewBox="0 0 32 32"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Uap hangat */}
      <rect x="10" y="3" width="2" height="4" fill="#F59E0B" />
      <rect x="15" y="2" width="2" height="5" fill="#F59E0B" />
      <rect x="20" y="3" width="2" height="4" fill="#F59E0B" />
      {/* Badan cangkir */}
      <rect
        x="6"
        y="10"
        width="16"
        height="14"
        fill="#FFFFFF"
        stroke="#0B0D17"
        strokeWidth="2"
      />
      {/* Kopi di atas */}
      <rect x="8" y="11" width="12" height="3" fill="#78350F" />
      {/* Pegangan */}
      <path
        d="M22 13 H26 V20 H22"
        stroke="#0B0D17"
        strokeWidth="2"
        fill="none"
      />
      {/* Tatakan */}
      <rect
        x="4"
        y="25"
        width="20"
        height="3"
        fill="#FACC15"
        stroke="#0B0D17"
        strokeWidth="2"
      />
    </svg>
  );
}

export function TraktirCoffeeModal({
  isOpen,
  onClose,
  onTryAnotherFrame,
}: TraktirCoffeeModalProps) {
  const [hasThanked, setHasThanked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deepLinkNotice, setDeepLinkNotice] = useState(false);
  const [qrisHidden, setQrisHidden] = useState(false);

  if (!isOpen) return null;

  const rawNumber = process.env.NEXT_PUBLIC_SHOPEEPAY_NUMBER || '';
  const rawName = process.env.NEXT_PUBLIC_SHOPEEPAY_NAME || '';
  const shopeeNumber =
    rawNumber && !rawNumber.includes('<NOMOR_') ? rawNumber : '0812-XXXX-XXXX';
  const shopeeName =
    rawName && !rawName.includes('<NAMA_') ? rawName : 'Developer Generustasik';

  const handleCopyNumber = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shopeeNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleOpenShopeePay = () => {
    setDeepLinkNotice(true);
    if (typeof window !== 'undefined') {
      window.location.href = 'shopeeid://';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0D17]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 font-host">
      <div className="w-full sm:max-w-md bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-4 max-h-[92dvh] overflow-y-auto">
        {hasThanked ? (
          /* TAMPILAN UCAPAN TERIMA KASIH */
          <div className="py-4 text-center space-y-4">
            <div className="flex items-center justify-center gap-3">
              <Sparkles
                className="w-8 h-8 text-[#F59E0B] animate-pulse"
                strokeWidth={2.5}
              />
              <Heart
                className="w-10 h-10 text-[#FF4D6D] fill-[#FF4D6D] animate-bounce"
                strokeWidth={2.5}
              />
              <Sparkles
                className="w-8 h-8 text-[#F59E0B] animate-pulse"
                strokeWidth={2.5}
              />
            </div>

            <p className="font-host font-extrabold text-lg sm:text-xl leading-relaxed text-[#0B0D17]">
              Alhamdulillah jazakumullohu khairah atas traktiran nyaa, iam happy for yu.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] px-4 bg-[#34D399] text-[#0B0D17] arcade-border arcade-shadow rounded-xl font-extrabold text-xs cursor-pointer"
              >
                Kembali ke Foto
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTryAnotherFrame();
                }}
                className="min-h-[48px] px-4 bg-[#FFD166] text-[#0B0D17] arcade-border arcade-shadow rounded-xl font-extrabold text-xs cursor-pointer"
              >
                Coba Frame Lain
              </button>
            </div>
          </div>
        ) : (
          /* TAMPILAN UTAMA MODAL TRAKTIR COFFEE */
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <PixelCoffeeCupSvg />
                <div>
                  <h2 className="font-arcade text-xs sm:text-sm text-[#0B0D17] leading-snug">
                    Traktir Coffee Developer? ☕
                  </h2>
                  <p className="text-xs font-semibold text-slate-600 mt-1">
                    Boleh bil ma&apos;ruf yaa — sukarela &amp; nominal bebas. Tidak wajib kok, hasil fotomu sudah aman di HP!
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="w-9 h-9 bg-slate-100 arcade-border rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2.5} />
              </button>
            </div>

            {/* Kartu ShopeePay */}
            <div className="p-4 bg-amber-50 arcade-border rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase text-[#B45309]">
                  ShopeePay
                </span>
                <span className="text-xs font-extrabold text-[#0B0D17]">
                  a.n. {shopeeName}
                </span>
              </div>

              <div className="p-3 bg-white border-2 border-[#0B0D17] rounded-lg font-mono-soal font-bold text-lg text-center tracking-wider">
                {shopeeNumber}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyNumber}
                  className="min-h-[44px] px-3 bg-[#FFD166] text-[#0B0D17] arcade-border rounded-lg font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={2.5} />
                      Nomor tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" strokeWidth={2.5} />
                      Salin Nomor ShopeePay
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenShopeePay}
                  className="min-h-[44px] px-3 bg-[#FB923C] text-[#0B0D17] arcade-border rounded-lg font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" strokeWidth={2.5} />
                  Buka Aplikasi ShopeePay
                </button>
              </div>

              <p className="text-[11px] font-semibold text-slate-600 text-center">
                Tinggal tempel nomor &amp; masukkan nominal seikhlasnya
              </p>

              {deepLinkNotice && (
                <p className="text-[11px] font-bold text-[#0369A1] text-center bg-sky-50 border border-sky-300 rounded px-2 py-1">
                  Jika aplikasi tidak terbuka otomatis (misalnya di desktop), silakan salin nomor di atas lalu transfer lewat HP.
                </p>
              )}
            </div>

            {/* Slot QR Opsional */}
            {!qrisHidden && (
              <div className="p-3 bg-slate-50 arcade-border rounded-xl flex flex-col items-center gap-2">
                <img
                  src="/images/qris-coffee.png"
                  alt="QR Traktir Coffee"
                  onError={() => setQrisHidden(true)}
                  className="w-40 h-40 object-contain bg-white border border-slate-300 rounded"
                />
                <a
                  href="/images/qris-coffee.png"
                  download="qris-coffee.png"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white arcade-border rounded text-xs font-extrabold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Simpan Gambar QR
                </a>
              </div>
            )}

            {/* Tombol Aksi Bawah */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] px-3 bg-slate-200 text-[#0B0D17] arcade-border rounded-xl font-extrabold text-xs cursor-pointer"
              >
                Lain Kali / Tutup
              </button>

              <button
                type="button"
                onClick={() => setHasThanked(true)}
                className="min-h-[48px] px-3 bg-[#34D399] text-[#0B0D17] arcade-border arcade-shadow rounded-xl font-extrabold text-xs cursor-pointer"
              >
                Sudah Traktir ☕
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
