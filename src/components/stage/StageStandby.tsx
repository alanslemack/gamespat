'use client';

import React from 'react';
import { Volume2, CheckCircle2 } from 'lucide-react';
import {
  PixelCharacter,
  PixelRocket,
} from '@/components/stage/PixelDecorations';

interface StageStandbyProps {
  sessionTitle: string;
  isAudioUnlocked: boolean;
  onUnlockAudio: () => void;
}

export function StageStandby({
  sessionTitle,
  isAudioUnlocked,
  onUnlockAudio,
}: StageStandbyProps) {
  return (
    <section className="relative flex-1 flex flex-col items-center justify-between px-6 py-4 overflow-hidden">
      {/* Roket piksel melayang di atas tengah */}
      <div className="pt-1">
        <PixelRocket size={96} />
      </div>

      {/* Baris tengah: 2 karakter putra di kiri, Judul di tengah, 3 karakter putri di kanan */}
      <div className="w-full max-w-7xl flex items-center justify-between gap-4 my-auto">
        {/* Kiri: 2 Remaja Putra */}
        <div className="hidden md:flex items-end gap-3 shrink-0">
          <PixelCharacter index={0} size={96} delayMs={0} />
          <PixelCharacter index={1} size={96} delayMs={200} />
        </div>

        {/* Tengah: Judul Utama & Tombol Audio */}
        <div className="flex-1 flex flex-col items-center text-center px-4">
          <div className="inline-block px-4 py-1.5 bg-[#FFD166] text-[#0B0D17] arcade-border arcade-shadow font-arcade text-[10px] sm:text-xs uppercase mb-4">
            {sessionTitle || 'BABAK 1 • GAMES PAT 29 KARAKTER LUHUR'}
          </div>

          <h1 className="font-arcade text-3xl sm:text-5xl lg:text-6xl text-[#FACC15] arcade-text-shadow leading-tight tracking-wide">
            GAMES PAT
          </h1>
          <h2 className="font-arcade text-xl sm:text-3xl lg:text-4xl text-white arcade-text-shadow leading-snug tracking-wide mt-2 max-w-3xl">
            29 KARAKTER LUHUR
          </h2>

          <p className="font-arcade text-[10px] sm:text-xs text-[#BFDBFE] mt-4 tracking-wider">
            BY GENMATEK STUDIO X ALANSLEBEWW
          </p>

          <div className="mt-7">
            {!isAudioUnlocked ? (
              <button
                type="button"
                onClick={onUnlockAudio}
                className="px-7 py-4 bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg arcade-bevel font-arcade text-xs sm:text-sm flex items-center gap-3 hover:bg-[#FEF08A] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-transform cursor-pointer"
              >
                <Volume2 className="w-5 h-5" strokeWidth={2.5} />
                MULAI &amp; AKTIFKAN AUDIO
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-5 py-3 bg-[#34D399] text-[#0B0D17] arcade-border arcade-shadow font-arcade text-xs">
                <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                SIAP BERTANDING
              </div>
            )}
          </div>
        </div>

        {/* Kanan: 3 Remaja Putri Berhijab */}
        <div className="hidden md:flex items-end gap-2 shrink-0">
          <PixelCharacter index={2} size={88} delayMs={400} />
          <PixelCharacter index={3} size={88} delayMs={600} />
          <PixelCharacter index={4} size={88} delayMs={800} />
        </div>
      </div>

      {/* Mobile/Tablet: 5 Karakter kompak di bawah */}
      <div className="relative z-10 flex md:hidden items-end justify-center gap-2 pb-1">
        {[0, 1, 2, 3, 4].map((idx) => (
          <PixelCharacter
            key={idx}
            index={idx}
            size={52}
            delayMs={idx * 200}
            showCloud={true}
          />
        ))}
      </div>
      {/* Spacer bawah */}
      <div className="hidden md:block h-2" />
    </section>
  );
}
