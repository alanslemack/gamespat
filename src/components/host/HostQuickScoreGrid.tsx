'use client';

import React from 'react';
import { TEAM_COLOR_ORDER, TEAM_COLOR_PALETTES } from '@/lib/constants';
import type { Team } from '@/types/game';

interface HostQuickScoreGridProps {
  teams: Team[];
  activeTeamId: string | null;
  onSelectActiveTeam: (teamId: string) => void;
  onAdjustScore: (teamId: string, delta: number, reason: string) => void;
}

export function HostQuickScoreGrid({
  teams,
  activeTeamId,
  onSelectActiveTeam,
  onAdjustScore,
}: HostQuickScoreGridProps) {
  return (
    <section className="bg-white text-[#0B0D17] arcade-border arcade-shadow p-4 rounded-lg">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-base font-extrabold tracking-tight">
          Quick Score Grid (Maju Bersama & Koreksi)
        </h3>
        <span className="text-xs font-semibold text-slate-500">
          Klik nama tim untuk set giliran aktif
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {teams.map((team, idx) => {
          const palette =
            TEAM_COLOR_PALETTES[
              team.colorKey ?? TEAM_COLOR_ORDER[idx % TEAM_COLOR_ORDER.length]
            ];
          const isActive = team.id === activeTeamId;

          return (
            <div
              key={team.id}
              className={`p-3 rounded-lg arcade-border transition-all ${
                isActive ? 'ring-4 ring-[#38BDF8] bg-sky-50' : 'bg-slate-50'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectActiveTeam(team.id)}
                className="w-full flex items-center justify-between gap-2 mb-2.5 text-left cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-4 h-4 rounded-sm border-2 border-[#0B0D17] shrink-0"
                    style={{ backgroundColor: palette.bg }}
                  />
                  <span className="font-extrabold text-sm truncate">
                    {team.name}
                  </span>
                  {isActive && (
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#0B0D17] text-white rounded">
                      Aktif
                    </span>
                  )}
                </div>
                <span className="font-arcade text-sm shrink-0">
                  {team.score}
                </span>
              </button>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onAdjustScore(team.id, -100, 'Koreksi cepat -100')
                  }
                  className="min-h-[48px] bg-red-500 text-white font-extrabold text-sm arcade-border rounded active:translate-y-[2px] cursor-pointer"
                >
                  -100
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAdjustScore(team.id, 50, 'Poin cepat +50')
                  }
                  className="min-h-[48px] bg-emerald-400 text-[#0B0D17] font-extrabold text-sm arcade-border rounded active:translate-y-[2px] cursor-pointer"
                >
                  +50
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAdjustScore(team.id, 100, 'Poin cepat +100')
                  }
                  className="min-h-[48px] bg-emerald-600 text-white font-extrabold text-sm arcade-border rounded active:translate-y-[2px] cursor-pointer"
                >
                  +100
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
