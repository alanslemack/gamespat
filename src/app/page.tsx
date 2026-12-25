import Link from 'next/link';
import { Radio } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-space-checkerboard flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white arcade-border-4 arcade-shadow-lg arcade-bevel p-8 sm:p-10 text-center">
        <p className="font-arcade text-[10px] sm:text-xs text-[#3140A3] tracking-wider uppercase mb-3">
          BY GENMATEK STUDIO X ALANSLEBEWW
        </p>
        <h1 className="font-arcade text-2xl sm:text-4xl text-[#0B0D17] leading-relaxed mb-2">
          GAMES PAT
        </h1>
        <h2 className="font-arcade text-sm sm:text-xl text-[#253185] leading-relaxed mb-5">
          29 KARAKTER LUHUR
        </h2>
        <p className="font-mono-soal text-sm sm:text-base text-[#334155] mb-8">
          Selamat datang peserta! Siapkan timmu dan masuk ke ruang buzzer untuk mulai bertanding.
        </p>

        <Link
          href="/buzzer"
          className="w-full min-h-[68px] px-6 py-4 bg-[#FF4D6D] text-white arcade-border-4 arcade-shadow-lg flex items-center justify-center gap-3 hover:-translate-y-0.5 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-transform"
        >
          <Radio className="w-7 h-7 shrink-0" strokeWidth={2.5} />
          <span className="font-arcade text-xs sm:text-sm leading-relaxed">
            MASUK SEBAGAI PESERTA (BUZZER)
          </span>
        </Link>
      </div>
    </main>
  );
}
