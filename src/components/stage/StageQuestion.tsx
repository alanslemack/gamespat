'use client';

import React, { useEffect, useState } from 'react';
import { Rocket, Sparkles, ImageOff } from 'lucide-react';
import { PixelCharacter } from '@/components/stage/PixelDecorations';
import type { Question, QuestionOptionKey, TimerState } from '@/types/game';

interface StageQuestionProps {
  question: Question;
  questionNumber: number;
  timer: TimerState;
  isAnswerRevealed: boolean;
  jackpotValue: number | null;
}

export function StageQuestion({
  question,
  questionNumber,
  timer,
  isAnswerRevealed,
  jackpotValue,
}: StageQuestionProps) {
  const [currentImgSrc, setCurrentImgSrc] = useState<string | null>(
    question.imageUrl ?? null
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setCurrentImgSrc(question.imageUrl ?? null);
    setImgError(false);
  }, [question.id, question.imageUrl]);

  const handleImageError = () => {
    if (currentImgSrc && currentImgSrc.endsWith('.webp')) {
      setCurrentImgSrc(currentImgSrc.replace(/\.webp$/i, '.svg'));
      return;
    }
    setImgError(true);
  };

  const progressPct =
    timer.totalSeconds > 0
      ? Math.max(0, Math.min(100, (timer.remainingSeconds / timer.totalSeconds) * 100))
      : 0;

  const isCritical = timer.remainingSeconds <= 5 && timer.remainingSeconds > 0;
  const barColor =
    progressPct > 50
      ? 'bg-[#22C55E]'
      : progressPct > 25
      ? 'bg-[#FACC15]'
      : 'bg-[#EF4444]';

  const tabLabel = jackpotValue
    ? `JACKPOT +${jackpotValue}`
    : question.mode === 'pg_image'
    ? `SOAL ${String(questionNumber).padStart(2, '0')} • TEBAK GAMBAR`
    : `SOAL ${String(questionNumber).padStart(2, '0')} • PILIHAN GANDA`;

  return (
    <section className="relative z-10 flex-1 flex flex-col justify-between px-6 lg:px-10 py-4 overflow-hidden">
      {/* Dua Kolom Utama */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto">
        {/* Kolom Kiri: Gambar (jika pg_image) + Kartu Dialog Soal */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {question.mode === 'pg_image' && (
            <div className="w-full aspect-video max-h-[46vh] bg-white arcade-border-4 arcade-shadow-lg p-2.5 rounded-xl flex items-center justify-center overflow-hidden">
              {currentImgSrc && !imgError ? (
                <img
                  src={currentImgSrc}
                  alt="Ilustrasi Soal"
                  onError={handleImageError}
                  className="w-full h-full object-contain bg-slate-50 rounded"
                />
              ) : (
                <div className="w-full h-full bg-indigo-50 rounded flex flex-col items-center justify-center gap-2 text-[#3140A3]">
                  <ImageOff className="w-12 h-12" strokeWidth={2} />
                  <span className="font-arcade text-xs">
                    ILUSTRASI SOAL {question.id.toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Kotak Dialog Putih RPG ber-tab */}
          <div className="relative pt-4">
            <div className="inline-block px-4 py-1.5 bg-[#FFD166] text-[#0B0D17] arcade-border font-arcade text-[10px] lg:text-xs -mb-1 ml-4 relative z-10 rounded-t-lg">
              {tabLabel}
            </div>

            <div className="bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg arcade-bevel rounded-xl p-6 lg:p-8">
              <p
                className={`font-mono-soal font-bold leading-snug ${
                  question.mode === 'pg_image'
                    ? 'text-xl lg:text-2xl xl:text-3xl'
                    : 'text-2xl lg:text-3xl xl:text-4xl'
                }`}
              >
                {question.prompt}
              </p>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Timer Bar Roket + Opsi A, B, C */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Bar Timer Piksel */}
          <div className="bg-white arcade-border-4 arcade-shadow rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-arcade text-[10px] text-[#3140A3]">
                WAKTU
              </span>
              <span
                className={`font-arcade text-base lg:text-xl ${
                  isCritical ? 'text-red-600 animate-pulse' : 'text-[#0B0D17]'
                }`}
              >
                {timer.remainingSeconds}s
              </span>
            </div>

            <div className="relative w-full h-6 bg-slate-200 arcade-border rounded overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${barColor} ${
                  isCritical ? 'animate-pulse' : ''
                }`}
                style={{ width: `${progressPct}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-300"
                style={{ left: `${Math.max(6, Math.min(94, progressPct))}%` }}
              >
                <Rocket className="w-4 h-4 text-[#0B0D17] fill-white" strokeWidth={2.5} />
              </div>
            </div>
          </div>

          {/* 3 Kotak Pilihan A, B, C */}
          <div className="flex flex-col gap-3">
            {(['A', 'B', 'C'] as QuestionOptionKey[]).map((key) => {
              const text = question.options?.[key];
              if (!text) return null;

              const isCorrect = question.correctOption === key;
              let cardStyle = 'bg-white text-[#0B0D17]';
              if (isAnswerRevealed) {
                cardStyle = isCorrect
                  ? 'bg-[#22C55E] text-[#0B0D17] ring-4 ring-[#FACC15] scale-[1.02]'
                  : 'bg-white/75 text-slate-500 opacity-65';
              }

              return (
                <div
                  key={key}
                  className={`arcade-border-4 arcade-shadow rounded-xl p-4 lg:p-5 flex items-center gap-4 transition-all ${cardStyle}`}
                >
                  <span
                    className={`w-11 h-11 shrink-0 rounded-lg arcade-border flex items-center justify-center font-arcade text-base ${
                      isAnswerRevealed && isCorrect
                        ? 'bg-[#FACC15] text-[#0B0D17]'
                        : 'bg-[#38BDF8] text-[#0B0D17]'
                    }`}
                  >
                    {key}
                  </span>
                  <span className="font-mono-soal font-bold text-lg lg:text-2xl leading-tight">
                    {text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Kotak Hikmah / Catatan saat Reveal */}
      {isAnswerRevealed && question.note && (
        <div className="relative z-20 mt-3 mx-auto max-w-4xl w-full bg-[#FEF08A] text-[#0B0D17] arcade-border-4 arcade-shadow rounded-xl px-5 py-3 flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-[#B45309] shrink-0" strokeWidth={2.5} />
          <div className="font-host text-sm lg:text-base font-bold">
            <span className="font-arcade text-[10px] mr-2 px-2 py-0.5 bg-[#0B0D17] text-[#FACC15] rounded">
              HIKMAH
            </span>
            {question.note}
          </div>
        </div>
      )}

      {/* Aksen 2 karakter kecil di sudut luar bawah (tampil di layar >= lg) */}
      <div className="pointer-events-none hidden lg:block absolute bottom-1 left-3 z-10 opacity-95">
        <PixelCharacter index={0} size={60} delayMs={0} showCloud={false} />
      </div>
      <div className="pointer-events-none hidden lg:block absolute bottom-1 right-3 z-10 opacity-95">
        <PixelCharacter index={2} size={60} delayMs={300} showCloud={false} />
      </div>
    </section>
  );
}
