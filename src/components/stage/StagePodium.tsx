'use client';

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Crown } from 'lucide-react';
import { TEAM_COLOR_PALETTES } from '@/lib/constants';
import { PixelCharacter } from '@/components/stage/PixelDecorations';
import type { Team } from '@/types/game';

interface StagePodiumProps {
  teams: Team[];
}

export function StagePodium({ teams }: StagePodiumProps) {
  const sorted = [...teams].sort((a, b) => b.score - a.score);
  const first = sorted[0];
  const second = sorted[1];
  const third = sorted[2];
  const rest = sorted.slice(3);

  useEffect(() => {
    try {
      void confetti({
        particleCount: 110,
        spread: 85,
        origin: { y: 0.55 },
      });
    } catch {
      // Ignore confetti error in headless/SSR
    }
  }, []);

  const renderPodiumBlock = (
    team: Team | undefined,
    rank: 1 | 2 | 3,
    heightClass: string
  ) => {
    if (!team) return null;
    const palette = TEAM_COLOR_PALETTES[team.colorKey];

    return (
      <div className="flex flex-col items-center justify-end w-44 sm:w-56">
        {rank === 1 && (
          <Crown
            className="w-12 h-12 text-[#FACC15] fill-[#FACC15] mb-1 animate-pixel-bob"
            strokeWidth={2.5}
          />
        )}
        <div className="mb-2 text-center">
          <div className="font-host font-extrabold text-base sm:text-xl text-white arcade-text-shadow truncate max-w-[200px]">
            {team.name}
          </div>
          <div className="font-arcade text-lg sm:text-2xl text-[#FACC15] arcade-text-shadow">
            {team.score}
          </div>
        </div>

        <div
          style={{
            backgroundColor: palette.bg,
            color: palette.text,
          }}
          className={`w-full ${heightClass} arcade-border-4 arcade-shadow-lg rounded-t-2xl flex flex-col items-center justify-center p-3`}
        >
          <span className="font-arcade text-2xl sm:text-4xl">#{rank}</span>
        </div>
      </div>
    );
  };

  return (
    <section className="relative z-10 flex-1 flex flex-col items-center justify-between px-6 py-4 overflow-hidden">
      <div className="text-center">
        <h2 className="font-arcade text-3xl lg:text-5xl text-[#FACC15] arcade-text-shadow">
          CONGRATS!
        </h2>
        <p className="font-mono-soal font-bold text-sm lg:text-lg text-[#BFDBFE] mt-2">
          HASIL AKHIR GAMES PAT 29 KARAKTER LUHUR
        </p>
        <p className="font-arcade text-[10px] text-[#FFD166] mt-1">
          BY GENMATEK STUDIO X ALANSLEBEWW
        </p>
      </div>

      {/* Podium Juara 2 - Juara 1 - Juara 3 */}
      <div className="flex items-end justify-center gap-4 sm:gap-6 my-auto pt-4">
        {renderPodiumBlock(second, 2, 'h-32 sm:h-40')}
        {renderPodiumBlock(first, 1, 'h-44 sm:h-56')}
        {renderPodiumBlock(third, 3, 'h-24 sm:h-32')}
      </div>

      {/* Daftar peringkat 4-6 jika tim > 3 */}
      {rest.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3 mb-2">
          {rest.map((team, idx) => (
            <div
              key={team.id}
              className="px-4 py-1.5 bg-white text-[#0B0D17] arcade-border rounded-lg font-host font-bold text-xs sm:text-sm"
            >
              #{idx + 4} {team.name}: <strong>{team.score}</strong>
            </div>
          ))}
        </div>
      )}

      {/* 5 Karakter Remaja Piksel Merayakan */}
      <div className="relative z-10 flex items-end justify-center gap-2 sm:gap-4 pt-1">
        {[0, 1, 2, 3, 4].map((idx) => (
          <PixelCharacter
            key={idx}
            index={idx}
            size={64}
            delayMs={idx * 200}
            showCloud={false}
          />
        ))}
      </div>
    </section>
  );
}
