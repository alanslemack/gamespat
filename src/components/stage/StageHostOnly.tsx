'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { PixelCharacter } from '@/components/stage/PixelDecorations';
import type { Question, TimerState } from '@/types/game';

interface StageHostOnlyProps {
  question: Question;
  timer: TimerState;
  isAnswerRevealed: boolean;
  showActiveLetterOnStage: boolean;
}

export function StageHostOnly({
  question,
  timer,
  isAnswerRevealed,
  showActiveLetterOnStage,
}: StageHostOnlyProps) {
  const mins = Math.floor(timer.remainingSeconds / 60);
  const secs = timer.remainingSeconds % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const progressPct =
    timer.totalSeconds > 0
      ? Math.max(0, Math.min(100, (timer.remainingSeconds / timer.totalSeconds) * 100))
      : 0;
  const isCritical = timer.remainingSeconds <= 5 && timer.remainingSeconds > 0;

  const ribbonTitle =
    question.mode === 'tebak_gaya'
      ? 'SESI MAJU BERSAMA • TEBAK GAYA'
      : 'SESI MAJU BERSAMA • SEBUT KATA';

  const revealText = question.answer || question.secretWord || '';

  return (
    <section className="relative z-10 flex-1 flex flex-col items-center justify-between px-6 py-4 overflow-hidden">
      {/* Ribbon Besar */}
      <div className="px-6 py-3 bg-[#FACC15] text-[#0B0D17] arcade-border-4 arcade-shadow-lg rounded-xl">
        <h2 className="font-arcade text-sm sm:text-xl lg:text-2xl text-center">
          {ribbonTitle}
        </h2>
      </div>

      {/* Tengah: 2 Putra Kiri | Timer Raksasa (+ Huruf Target) | 3 Putri Kanan */}
      <div className="w-full max-w-7xl flex items-center justify-between gap-4 my-auto">
        <div className="hidden lg:flex items-end gap-2 shrink-0">
          <PixelCharacter index={0} size={86} delayMs={0} />
          <PixelCharacter index={1} size={86} delayMs={200} />
        </div>

        <div className="flex-1 flex flex-col items-center gap-5">
          <div className="flex flex-wrap items-center justify-center gap-6">
            {/* Timer Digital Raksasa */}
            <div className="bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg arcade-bevel rounded-2xl px-8 py-6 text-center min-w-[260px]">
              <div className="font-arcade text-xs text-[#3140A3] mb-3">
                SISA WAKTU
              </div>
              <div
                className={`font-arcade text-5xl sm:text-6xl lg:text-7xl ${
                  isCritical ? 'text-red-600 animate-pulse' : 'text-[#0B0D17]'
                }`}
              >
                {formattedTime}
              </div>
              <div className="mt-4 w-full h-5 bg-slate-200 arcade-border rounded overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isCritical
                      ? 'bg-[#EF4444]'
                      : progressPct > 40
                      ? 'bg-[#22C55E]'
                      : 'bg-[#FACC15]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Kartu Huruf Target Raksasa (khusus sebut_kata jika toggle aktif) */}
            {question.mode === 'sebut_kata' &&
              showActiveLetterOnStage &&
              question.activeLetter && (
                <div className="bg-white text-[#0B0D17] arcade-border-4 rounded-2xl px-9 py-6 text-center ring-4 ring-[#FACC15] shadow-[0_0_32px_rgba(250,204,21,0.85)]">
                  <div className="font-arcade text-[10px] text-[#B45309] mb-2">
                    HURUF TARGET
                  </div>
                  <div className="font-arcade text-6xl sm:text-7xl lg:text-8xl text-[#253185]">
                    {question.activeLetter}
                  </div>
                </div>
              )}
          </div>

          {/* Jawaban hanya tampil setelah Host klik Reveal */}
          {isAnswerRevealed && revealText && (
            <div className="w-full max-w-2xl bg-[#22C55E] text-[#0B0D17] arcade-border-4 arcade-shadow-lg rounded-2xl p-5 text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0B0D17] text-[#FACC15] font-arcade text-[10px] rounded">
                <Sparkles className="w-3.5 h-3.5" /> JAWABAN RESMI
              </div>
              <div className="font-mono-soal font-bold text-xl lg:text-2xl">
                {revealText}
              </div>
              {question.note && (
                <div className="font-host text-sm font-bold text-[#0B0D17]/85">
                  {question.note}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hidden lg:flex items-end gap-1.5 shrink-0">
          <PixelCharacter index={2} size={82} delayMs={400} />
          <PixelCharacter index={3} size={82} delayMs={600} />
          <PixelCharacter index={4} size={82} delayMs={800} />
        </div>
      </div>

      {/* Mobile/Tablet: 5 Karakter kompak di bawah */}
      <div className="flex lg:hidden items-end justify-center gap-2 z-10">
        {[0, 1, 2, 3, 4].map((idx) => (
          <PixelCharacter
            key={idx}
            index={idx}
            size={50}
            delayMs={idx * 200}
            showCloud={true}
          />
        ))}
      </div>
      <div className="hidden lg:block h-2" />
    </section>
  );
}
