import Link from 'next/link';
import { ArrowRight, Radio } from 'lucide-react';
import {
  PixelCharacter,
  PixelRocket,
  SpaceBackdrop,
} from '@/components/stage/PixelDecorations';

export default function HomePage() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-space-checkerboard flex flex-col items-center justify-between px-4 py-6 sm:py-8 select-none">
      <SpaceBackdrop />

      {/* Roket piksel melayang di atas tengah */}
      <div className="relative z-10 pt-1">
        <PixelRocket size={88} />
      </div>

      {/* Baris tengah: Desktop (2 Putra Kiri | Hero Tengah | 3 Putri Kanan) */}
      <div className="relative z-10 w-full max-w-7xl flex items-center justify-between gap-4 my-auto py-4">
        {/* Kiri (Desktop): 2 Remaja Putra */}
        <div className="hidden md:flex items-end gap-3 shrink-0">
          <PixelCharacter index={0} size={92} delayMs={0} />
          <PixelCharacter index={1} size={92} delayMs={200} />
        </div>

        {/* Area Tengah (Hero) */}
        <div className="flex-1 flex flex-col items-center text-center px-2 sm:px-4">
          <div className="inline-block px-3.5 py-1.5 bg-[#0B0D17] text-[#BFDBFE] arcade-border font-arcade text-[9px] sm:text-[10px] tracking-wider uppercase mb-4 rounded">
            BY GENMATEK STUDIO X ALANSLEBEWW
          </div>

          <h1 className="font-arcade text-3xl sm:text-5xl lg:text-6xl text-[#FACC15] arcade-text-shadow leading-tight tracking-wide">
            GAMES PAT
          </h1>

          <div className="mt-3 inline-block px-4 py-2 bg-[#FFD166] text-[#0B0D17] arcade-border-4 arcade-shadow font-arcade text-xs sm:text-base lg:text-lg tracking-wide">
            29 KARAKTER LUHUR
          </div>

          <div className="mt-7 w-full max-w-md">
            <Link
              href="/buzzer"
              className="w-full min-h-[60px] px-6 py-4 bg-[#FF4D6D] text-white arcade-border-4 arcade-shadow-lg flex items-center justify-center gap-3 hover:bg-[#fb375b] active:translate-y-1 active:shadow-none transition-transform"
            >
              <Radio className="w-6 h-6 shrink-0" strokeWidth={2.5} />
              <span className="font-arcade text-xs sm:text-sm leading-relaxed">
                MASUK KE BUZZER PESERTA
              </span>
              <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={3} />
            </Link>
          </div>

          <p className="font-mono-soal font-bold text-xs sm:text-sm text-[#BFDBFE] mt-4">
            Siapkan PIN tim dari panitia untuk bergabung.
          </p>
        </div>

        {/* Kanan (Desktop): 3 Remaja Putri Berhijab */}
        <div className="hidden md:flex items-end gap-2 shrink-0">
          <PixelCharacter index={2} size={86} delayMs={400} />
          <PixelCharacter index={3} size={86} delayMs={600} />
          <PixelCharacter index={4} size={86} delayMs={800} />
        </div>
      </div>

      {/* Baris Bawah (Mobile Portrait): 5 Karakter Kompak */}
      <div className="relative z-10 flex md:hidden items-end justify-center gap-1.5 pb-1 w-full max-w-sm">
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

      {/* Spacer bawah desktop */}
      <div className="hidden md:block h-2" />
    </main>
  );
}
