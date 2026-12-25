'use client';

import React, { useEffect, useState } from 'react';
import { Crown, Sparkles, Zap } from 'lucide-react';
import { PixelCharacter } from '@/components/stage/PixelDecorations';
import type { BuzzerState } from '@/types/game';

interface StageJackpotProps {
  jackpotValue: number | null;
  spinPayload: { targetPoints: 300 | 400 | 500; triggeredAt: number } | null;
  buzzer: BuzzerState;
}

const CAPSULES: Array<300 | 400 | 500> = [300, 400, 500];

export function StageJackpot({
  jackpotValue,
  spinPayload,
  buzzer,
}: StageJackpotProps) {
  const [highlightedIdx, setHighlightedIdx] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    if (!spinPayload) {
      if (jackpotValue) {
        const idx = CAPSULES.indexOf(jackpotValue as 300 | 400 | 500);
        setHighlightedIdx(idx >= 0 ? idx : null);
      }
      return;
    }

    setIsSpinning(true);
    let step = 0;
    const totalSteps = 22; // ~2.5 detik

    const interval = window.setInterval(() => {
      step++;
      setHighlightedIdx(step % CAPSULES.length);

      if (step >= totalSteps) {
        window.clearInterval(interval);
        const targetIdx = CAPSULES.indexOf(spinPayload.targetPoints);
        setHighlightedIdx(targetIdx >= 0 ? targetIdx : 0);
        setIsSpinning(false);
      }
    }, 110);

    return () => window.clearInterval(interval);
  }, [spinPayload, jackpotValue]);

  return (
    <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-4 gap-8">
      <div className="flex items-center gap-3 px-6 py-3 bg-[#FACC15] text-[#0B0D17] arcade-border-4 arcade-shadow-lg rounded-xl">
        <Sparkles className="w-7 h-7" strokeWidth={2.5} />
        <h2 className="font-arcade text-2xl lg:text-4xl">SOAL JACKPOT!</h2>
        <Sparkles className="w-7 h-7" strokeWidth={2.5} />
      </div>

      {/* 3 Kapsul Hadiah Misteri */}
      <div className="w-full max-w-4xl grid grid-cols-3 gap-6">
        {CAPSULES.map((pts, idx) => {
          const isActive = highlightedIdx === idx;
          const isWinner = !isSpinning && isActive;

          return (
            <div
              key={pts}
              className={`relative rounded-2xl arcade-border-4 p-8 flex flex-col items-center justify-center text-center transition-all duration-150 ${
                isWinner
                  ? 'bg-[#FACC15] text-[#0B0D17] scale-110 ring-8 ring-white shadow-[0_0_40px_rgba(250,204,21,0.95)]'
                  : isActive
                  ? 'bg-[#38BDF8] text-[#0B0D17] scale-105 arcade-shadow-lg'
                  : 'bg-white/90 text-[#0B0D17] arcade-shadow opacity-80'
              }`}
            >
              {isWinner && (
                <div className="absolute -top-6 bg-[#0B0D17] text-[#FACC15] p-2 rounded-full border-2 border-[#FACC15]">
                  <Crown className="w-7 h-7 fill-current" />
                </div>
              )}

              <span className="font-arcade text-3xl lg:text-5xl mb-2">
                +{pts}
              </span>
              <span className="font-arcade text-xs tracking-wider">POIN</span>
            </div>
          );
        })}
      </div>

      {/* Banner Status Buzzer */}
      <div
        className={`px-7 py-3.5 rounded-xl arcade-border-4 arcade-shadow font-arcade text-xs sm:text-base flex items-center gap-3 ${
          buzzer.status === 'armed'
            ? 'bg-[#22C55E] text-[#0B0D17] animate-pulse'
            : 'bg-white text-[#0B0D17]'
        }`}
      >
        <Zap className="w-5 h-5" strokeWidth={2.5} />
        {buzzer.status === 'armed'
          ? 'BUZZER TERBUKA — TEKAN SEKARANG!'
          : isSpinning
          ? 'MENGOCOK POIN JACKPOT...'
          : 'MENUNGGU HOST...'}
      </div>
      {/* 5 Karakter Remaja Bersorak di Bawah */}
      <div className="relative z-10 flex items-end justify-center gap-2 sm:gap-4 pt-1">
        {[0, 1, 2, 3, 4].map((idx) => (
          <PixelCharacter
            key={idx}
            index={idx}
            size={58}
            delayMs={idx * 200}
            showCloud={true}
          />
        ))}
      </div>
    </section>
  );
}
