'use client';

import React from 'react';
import { Package, Lock, Sparkles } from 'lucide-react';
import { TEAM_COLOR_PALETTES } from '@/lib/constants';
import type { QuestionPack, Team } from '@/types/game';

interface StagePackSelectProps {
  packs: QuestionPack[];
  teams: Team[];
  activeTeamId: string | null;
}

export function StagePackSelect({
  packs,
  teams,
  activeTeamId,
}: StagePackSelectProps) {
  const activeTeam = teams.find((t) => t.id === activeTeamId) ?? null;

  return (
    <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 py-4">
      <div className="text-center mb-6">
        <h2 className="font-arcade text-2xl lg:text-4xl text-[#FACC15] arcade-text-shadow mb-3">
          PILIH KAPSUL PAKET SOAL
        </h2>
        {activeTeam && (
          <div
            style={{
              backgroundColor: TEAM_COLOR_PALETTES[activeTeam.colorKey].bg,
              color: TEAM_COLOR_PALETTES[activeTeam.colorKey].text,
            }}
            className="inline-block px-5 py-2 arcade-border arcade-shadow font-host font-extrabold text-base lg:text-xl rounded-lg"
          >
            Giliran Memilih: {activeTeam.name}
          </div>
        )}
      </div>

      {packs.length === 0 ? (
        <div className="bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg p-8 rounded-xl text-center max-w-lg">
          <p className="font-arcade text-sm">
            HOST SEDANG MENYIAPKAN PAKET SOAL...
          </p>
        </div>
      ) : (
        <div className="w-full max-w-5xl grid grid-cols-2 sm:grid-cols-3 gap-5">
          {packs.map((pack) => {
            const owner = teams.find((t) => t.id === pack.claimedByTeamId);
            const isClaimed = Boolean(pack.claimedByTeamId);

            return (
              <div
                key={pack.id}
                className={`relative rounded-2xl arcade-border-4 p-5 flex flex-col items-center justify-center text-center transition-all ${
                  isClaimed
                    ? 'bg-slate-700/80 text-slate-300 opacity-70'
                    : 'bg-gradient-to-b from-[#FEF08A] to-[#FFD166] text-[#0B0D17] arcade-shadow-lg'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-xl arcade-border flex items-center justify-center mb-3 ${
                    isClaimed ? 'bg-slate-600' : 'bg-[#38BDF8]'
                  }`}
                >
                  {isClaimed ? (
                    <Lock className="w-7 h-7" strokeWidth={2.5} />
                  ) : (
                    <Package className="w-7 h-7 text-[#0B0D17]" strokeWidth={2.5} />
                  )}
                </div>

                <div className="font-arcade text-base lg:text-xl mb-1.5">
                  {pack.label}
                </div>

                {isClaimed ? (
                  <div className="px-3 py-1 bg-[#0B0D17] text-white rounded font-host font-bold text-xs lg:text-sm">
                    Dipilih {owner?.name ?? 'Tim'}
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white arcade-border rounded font-host font-extrabold text-xs lg:text-sm">
                    <Sparkles className="w-3.5 h-3.5 text-[#3140A3]" />
                    {pack.questionIds.length} Soal • TERSEDIA
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
