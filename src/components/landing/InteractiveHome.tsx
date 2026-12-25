'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Lock,
  Monitor,
  Music,
  Radio,
  Settings,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import { playBgm, stopBgm, unlockAudio } from '@/lib/audio';
import {
  InteractiveCharacter,
  InteractiveRocket,
} from '@/components/landing/InteractiveCharacters';

function RichSpaceDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Vignette & Radial Glow lembut di belakang judul */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(99, 102, 241, 0.42) 0%, rgba(37, 49, 133, 0.15) 55%, rgba(11, 13, 23, 0.45) 100%)',
        }}
      />

      {/* Planet Bercincin Saturnus Piksel (Kiri Atas) */}
      <div className="absolute top-[11%] left-[5%] sm:left-[9%] opacity-85 animate-cloud-drift">
        <svg
          width="88"
          height="56"
          viewBox="0 0 88 56"
          fill="none"
          shapeRendering="crispEdges"
        >
          <ellipse
            cx="44"
            cy="30"
            rx="40"
            ry="10"
            stroke="#FACC15"
            strokeWidth="5"
          />
          <circle
            cx="44"
            cy="28"
            r="18"
            fill="#FB923C"
            stroke="#0B0D17"
            strokeWidth="4"
          />
          <path
            d="M10 32 Q44 42 78 28"
            stroke="#FEF08A"
            strokeWidth="4"
            fill="none"
          />
        </svg>
      </div>

      {/* Planet Ungu Kecil (Kanan Atas) */}
      <div
        className="absolute top-[14%] right-[6%] sm:right-[11%] opacity-85 animate-pixel-bob"
        style={{ animationDelay: '700ms' }}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          shapeRendering="crispEdges"
        >
          <circle
            cx="24"
            cy="24"
            r="18"
            fill="#A855F7"
            stroke="#0B0D17"
            strokeWidth="4"
          />
          <rect x="16" y="16" width="6" height="6" fill="#E9D5FF" />
          <rect x="28" y="26" width="4" height="4" fill="#6B21A8" />
        </svg>
      </div>

      {/* Komet Piksel Melintas Pelan */}
      <div
        className="hidden sm:block absolute top-[26%] left-[18%] opacity-75 animate-cloud-drift"
        style={{ animationDelay: '1.2s' }}
      >
        <svg
          width="72"
          height="24"
          viewBox="0 0 72 24"
          fill="none"
          shapeRendering="crispEdges"
        >
          <rect x="0" y="10" width="38" height="4" fill="#38BDF8" />
          <rect x="14" y="6" width="28" height="4" fill="#BAE6FD" />
          <rect
            x="44"
            y="4"
            width="16"
            height="16"
            fill="#FEF08A"
            stroke="#0B0D17"
            strokeWidth="3"
          />
        </svg>
      </div>

      {/* Gugusan Bintang Berkedip Multi-Ukuran */}
      {[
        { top: '9%', left: '34%', s: 10, d: '0ms' },
        { top: '18%', left: '68%', s: 12, d: '350ms' },
        { top: '38%', left: '7%', s: 9, d: '650ms' },
        { top: '44%', left: '92%', s: 11, d: '200ms' },
        { top: '72%', left: '14%', s: 10, d: '500ms' },
        { top: '78%', left: '84%', s: 12, d: '150ms' },
        { top: '86%', left: '48%', s: 8, d: '800ms' },
      ].map((st, idx) => (
        <div
          key={idx}
          className="absolute animate-star-twinkle"
          style={{ top: st.top, left: st.left, animationDelay: st.d }}
        >
          <svg
            width={st.s * 2}
            height={st.s * 2}
            viewBox="0 0 16 16"
            fill="none"
            shapeRendering="crispEdges"
          >
            <rect x="6" y="0" width="4" height="16" fill="#FEF08A" />
            <rect x="0" y="6" width="16" height="4" fill="#FEF08A" />
            <rect x="6" y="6" width="4" height="4" fill="#FFFFFF" />
          </svg>
        </div>
      ))}
    </div>
  );
}

export function InteractiveHome() {
  const [bgmOn, setBgmOn] = useState(false);
  const [showPanitiaModal, setShowPanitiaModal] = useState(false);

  // Matikan BGM saat meninggalkan halaman awal
  useEffect(() => {
    return () => {
      stopBgm();
    };
  }, []);

  const handleToggleBgm = () => {
    if (!bgmOn) {
      unlockAudio();
      void playBgm('standby');
      setBgmOn(true);
    } else {
      void playBgm('none');
      setBgmOn(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-space-checkerboard flex flex-col justify-between select-none">
      <RichSpaceDecor />

      {/* Bar Navigasi Tipis Transparan di Atas */}
      <nav className="relative z-30 w-full max-w-7xl mx-auto px-4 pt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleToggleBgm}
          className={`min-h-[38px] px-3 py-1.5 rounded-full border-2 border-[#0B0D17] font-host font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-colors ${
            bgmOn
              ? 'bg-[#34D399] text-[#0B0D17]'
              : 'bg-[#0B0D17]/75 text-white hover:bg-[#0B0D17]'
          }`}
        >
          {bgmOn ? (
            <>
              <Music className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>BGM: ON</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>Musik Latar</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowPanitiaModal(true)}
          className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#0B0D17]/75 hover:bg-[#0B0D17] text-slate-100 border-2 border-white/30 font-host font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Settings className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>Mode Panitia</span>
        </button>
      </nav>

      {/* Konten Utama */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-between px-4 pb-5 pt-2">
        {/* Roket Piksel Mengikuti Kursor */}
        <div className="pt-1">
          <InteractiveRocket size={90} />
        </div>

        {/* Baris Tengah: 2 Putra Kiri | Hero Tengah | 3 Putri Kanan */}
        <div className="w-full max-w-7xl flex items-center justify-between gap-4 my-auto py-3">
          {/* Desktop Kiri: 2 Remaja Putra */}
          <div className="hidden md:flex items-end gap-3 shrink-0">
            <InteractiveCharacter index={0} size={94} />
            <InteractiveCharacter index={1} size={94} />
          </div>

          {/* Hero Tengah */}
          <div className="flex-1 flex flex-col items-center text-center px-2 sm:px-4">
            <div className="inline-block px-3.5 py-1.5 bg-[#0B0D17] text-[#BFDBFE] arcade-border font-arcade text-[9px] sm:text-[10px] tracking-wider uppercase mb-4 rounded">
              BY GENMATEK STUDIO X ALANSLEBEWW
            </div>

            <div className="relative inline-block">
              <Sparkles
                className="hidden sm:block absolute -top-4 -left-7 w-6 h-6 text-[#FEF08A] animate-star-twinkle"
                strokeWidth={2.5}
              />
              <Sparkles
                className="hidden sm:block absolute -bottom-2 -right-7 w-6 h-6 text-[#FEF08A] animate-star-twinkle"
                strokeWidth={2.5}
              />
              <h1 className="font-arcade text-4xl sm:text-5xl lg:text-6xl text-[#FACC15] arcade-text-shadow leading-tight tracking-wide">
                GAMES PAT
              </h1>
            </div>

            <div className="mt-3 inline-block px-5 py-2 bg-[#FFD166] text-[#0B0D17] arcade-border-4 arcade-shadow font-arcade text-xs sm:text-base lg:text-lg tracking-wide">
              29 KARAKTER LUHUR
            </div>

            {/* Tombol Aksi Utama Raksasa */}
            <div className="mt-7 w-full max-w-md">
              <Link
                href="/buzzer"
                className="w-full min-h-[62px] px-6 py-4 bg-[#FF4D6D] text-white arcade-border-4 arcade-shadow-lg flex items-center justify-center gap-3 hover:bg-[#fb375b] active:translate-y-1 active:shadow-none transition-transform"
              >
                <Radio className="w-6 h-6 shrink-0" strokeWidth={2.5} />
                <span className="font-arcade text-xs sm:text-sm leading-relaxed">
                  MASUK KE BUZZER PESERTA
                </span>
                <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={3} />
              </Link>
            </div>

            {/* Strip 3 Langkah Ramah Peserta */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {[
                '1. Siapkan PIN Tim',
                '2. Pilih Tim',
                '3. Adu Cepat Buzzer',
              ].map((step) => (
                <span
                  key={step}
                  className="px-3 py-1 bg-white/95 text-[#0B0D17] border-2 border-[#0B0D17] rounded-full font-host font-extrabold text-[11px] sm:text-xs"
                >
                  {step}
                </span>
              ))}
            </div>
          </div>

          {/* Desktop Kanan: 3 Remaja Putri Berhijab */}
          <div className="hidden md:flex items-end gap-2 shrink-0">
            <InteractiveCharacter index={2} size={88} />
            <InteractiveCharacter index={3} size={88} />
            <InteractiveCharacter index={4} size={88} />
          </div>
        </div>

        {/* Mobile Portrait: 5 Karakter Berjajar Kompak di Bawah */}
        <div className="flex md:hidden items-end justify-center gap-1.5 pt-2 w-full max-w-sm">
          {[0, 1, 2, 3, 4].map((idx) => (
            <InteractiveCharacter key={idx} index={idx} size={52} showCloud />
          ))}
        </div>

        <div className="hidden md:block h-2" />
      </div>

      {/* Modal Akses Panitia */}
      {showPanitiaModal && (
        <div className="fixed inset-0 z-50 bg-[#0B0D17]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg rounded-2xl p-6 space-y-5 font-host">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-arcade text-[10px] text-[#3140A3] mb-1">
                  BY GENMATEK STUDIO X ALANSLEBEWW
                </p>
                <h2 className="font-arcade text-sm sm:text-base text-[#0B0D17] leading-snug">
                  PANEL NAVIGASI PANITIA • GAMES PAT
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowPanitiaModal(false)}
                className="w-10 h-10 bg-slate-100 arcade-border rounded-lg flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Tutup Modal"
              >
                <X className="w-5 h-5" strokeWidth={2.5} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              {/* Kartu 1: Stage */}
              <div className="p-4 bg-sky-50 arcade-border rounded-xl space-y-2.5">
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  <Monitor className="w-5 h-5 text-[#0369A1]" strokeWidth={2.5} />
                  <span>Layar Proyektor (/stage)</span>
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  Buka di laptop proyektor lalu tekan F11 &amp; aktifkan audio.
                </p>
                <a
                  href="/stage"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-4 py-2 bg-[#38BDF8] text-[#0B0D17] font-arcade text-xs arcade-border arcade-shadow rounded flex items-center justify-center gap-2"
                >
                  Buka Layar Stage →
                </a>
              </div>

              {/* Kartu 2: Host */}
              <div className="p-4 bg-amber-50 arcade-border rounded-xl space-y-2.5">
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  <Lock className="w-5 h-5 text-[#B45309]" strokeWidth={2.5} />
                  <span>Panel Kendali Host (/host)</span>
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  Buka di HP/laptop MC untuk atur paket, soal, skor, dan bel.
                </p>
                <Link
                  href="/host"
                  className="min-h-[48px] px-4 py-2 bg-[#FFD166] text-[#0B0D17] font-arcade text-xs arcade-border arcade-shadow rounded flex items-center justify-center gap-2"
                >
                  Buka Panel Host 🔒 →
                </Link>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border-2 border-emerald-400 rounded-lg text-xs font-semibold text-emerald-950">
              <strong>Aman Dibagikan:</strong> Link halaman depan ini aman langsung dibagikan ke grup peserta karena Panel Host tetap terkunci PIN Operator.
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
