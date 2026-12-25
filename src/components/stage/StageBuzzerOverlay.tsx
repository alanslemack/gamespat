'use client';

import React from 'react';
import { Zap } from 'lucide-react';
import { TEAM_COLOR_PALETTES } from '@/lib/constants';
import { CharacterAvatarMini } from '@/components/stage/PixelDecorations';
import type { BuzzerState, Team } from '@/types/game';

interface StageBuzzerOverlayProps {
  buzzer: BuzzerState;
  teams: Team[];
}

export function StageBuzzerOverlay({
  buzzer,
  teams,
}: StageBuzzerOverlayProps) {
  if (buzzer.status !== 'locked' || !buzzer.winnerTeamId) {
    return null;
  }

  const winnerIndex = teams.findIndex((t) => t.id === buzzer.winnerTeamId);
  const winner = teams[winnerIndex];
  if (!winner) return null;

  const palette = TEAM_COLOR_PALETTES[winner.colorKey];

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0D17]/80 backdrop-blur-sm flex items-center justify-center p-6">
      <div
        style={{
          backgroundColor: palette.bg,
          color: palette.text,
        }}
        className="w-full max-w-3xl arcade-border-4 shadow-[10px_10px_0px_#0B0D17] rounded-3xl p-8 sm:p-12 flex flex-col items-center text-center gap-5 animate-score-pop"
      >
        <div className="flex items-center gap-4">
          <Zap className="w-12 h-12 sm:w-16 sm:h-16 fill-current" strokeWidth={2.5} />
          <div className="bg-white border-4 border-[#0B0D17] rounded-2xl p-2">
            <CharacterAvatarMini
              index={winner.avatarIndex ?? winnerIndex}
              size={72}
            />
          </div>
          <Zap className="w-12 h-12 sm:w-16 sm:h-16 fill-current" strokeWidth={2.5} />
        </div>

        <div className="font-arcade text-2xl sm:text-4xl lg:text-5xl leading-snug">
          {winner.name.toUpperCase()} TERCEPAT!
        </div>

        <div className="px-5 py-2 bg-[#0B0D17] text-[#FACC15] font-arcade text-xs sm:text-sm rounded-lg">
          SILAKAN JAWAB SECARA LISAN
        </div>
      </div>
    </div>
  );
}
