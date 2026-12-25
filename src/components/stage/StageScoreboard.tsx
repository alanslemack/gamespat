'use client';

import React, { useEffect, useRef, useState } from 'react';
import { TEAM_COLOR_ORDER, TEAM_COLOR_PALETTES } from '@/lib/constants';
import { CharacterAvatarMini } from '@/components/stage/PixelDecorations';
import type { Team } from '@/types/game';

interface StageScoreboardProps {
  teams: Team[];
  activeTeamId: string | null;
}

export function StageScoreboard({
  teams,
  activeTeamId,
}: StageScoreboardProps) {
  const prevScoresRef = useRef<Record<string, number>>({});
  const [poppedTeamIds, setPoppedTeamIds] = useState<Record<string, boolean>>(
    {}
  );

  useEffect(() => {
    const changed: Record<string, boolean> = {};
    let hasChange = false;

    for (const team of teams) {
      const prev = prevScoresRef.current[team.id];
      if (prev !== undefined && prev !== team.score) {
        changed[team.id] = true;
        hasChange = true;
      }
      prevScoresRef.current[team.id] = team.score;
    }

    if (hasChange) {
      setPoppedTeamIds(changed);
      const timer = window.setTimeout(() => setPoppedTeamIds({}), 500);
      return () => window.clearTimeout(timer);
    }
  }, [teams]);

  const gridColsClass =
    teams.length <= 2
      ? 'grid-cols-2'
      : teams.length === 3
      ? 'grid-cols-3'
      : teams.length === 4
      ? 'grid-cols-4'
      : teams.length === 5
      ? 'grid-cols-5'
      : 'grid-cols-6';

  return (
    <header className={`relative z-20 w-full grid ${gridColsClass} gap-3 px-6 pt-4`}>
      {teams.map((team, idx) => {
        const palette =
          TEAM_COLOR_PALETTES[
            team.colorKey ?? TEAM_COLOR_ORDER[idx % TEAM_COLOR_ORDER.length]
          ];
        const isActive = team.id === activeTeamId;
        const isPopped = Boolean(poppedTeamIds[team.id]);

        return (
          <div
            key={team.id}
            style={{
              backgroundColor: palette.bg,
              color: palette.text,
            }}
            className={`relative rounded-xl arcade-border arcade-shadow px-3 py-2.5 flex items-center justify-between gap-2 transition-transform ${
              isActive
                ? 'scale-[1.03] ring-4 ring-[#FACC15] shadow-[0_0_24px_rgba(250,204,21,0.75)]'
                : 'opacity-95'
            }`}
          >
            {isActive && (
              <span className="absolute -top-3 left-3 px-2 py-0.5 bg-[#FACC15] text-[#0B0D17] border-2 border-[#0B0D17] font-arcade text-[9px] rounded">
                GILIRAN
              </span>
            )}

            <div className="flex items-center gap-2 min-w-0">
              <div className="bg-white/90 border-2 border-[#0B0D17] rounded-lg p-0.5 shrink-0">
                <CharacterAvatarMini index={team.avatarIndex ?? idx} size={34} />
              </div>
              <span className="font-host font-extrabold text-sm lg:text-base truncate">
                {team.name}
              </span>
            </div>

            <span
              className={`font-arcade text-lg lg:text-2xl shrink-0 ${
                isPopped ? 'animate-score-pop' : ''
              }`}
            >
              {team.score}
            </span>
          </div>
        );
      })}
    </header>
  );
}
