'use client';

import React from 'react';
import {
  Undo2,
  RefreshCw,
  Trophy,
  Volume2,
  MonitorPause,
  Music,
} from 'lucide-react';
import type { ScoreHistoryEntry, SfxName, StageViewMode } from '@/types/game';

interface HostSoundboardProps {
  scoreHistory: ScoreHistoryEntry[];
  bgmEnabled: boolean;
  onToggleBgm: () => void;
  onUndoScore: () => void;
  onForceSync: () => void;
  onSetStageView: (mode: StageViewMode) => void;
  onPlaySfx: (sfx: SfxName) => void;
}

export function HostSoundboard({
  scoreHistory,
  bgmEnabled,
  onToggleBgm,
  onUndoScore,
  onForceSync,
  onSetStageView,
  onPlaySfx,
}: HostSoundboardProps) {
  const lastEntry = scoreHistory[scoreHistory.length - 1];

  return (
    <section className="bg-white text-[#0B0D17] arcade-border arcade-shadow p-4 rounded-lg space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-[#3140A3]" strokeWidth={2.5} />
          <h3 className="text-base font-extrabold tracking-tight">
            Jaring Pengaman &amp; Mini Soundboard
          </h3>
        </div>

        <button
          type="button"
          onClick={onToggleBgm}
          className={`min-h-[48px] px-4 py-2 font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer ${
            bgmEnabled
              ? 'bg-[#34D399] text-[#0B0D17]'
              : 'bg-slate-300 text-slate-700'
          }`}
        >
          <Music className="w-4 h-4" strokeWidth={2.5} />
          BGM: {bgmEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Jaring Pengaman */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={onUndoScore}
          disabled={!lastEntry}
          className="min-h-[48px] px-3 py-2 bg-amber-300 text-[#0B0D17] font-bold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
        >
          <Undo2 className="w-4 h-4" strokeWidth={2.5} />
          <span>
            Undo Skor{' '}
            {lastEntry
              ? `(${lastEntry.delta > 0 ? '+' : ''}${lastEntry.delta})`
              : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={onForceSync}
          className="min-h-[48px] px-3 py-2 bg-sky-300 text-[#0B0D17] font-bold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" strokeWidth={2.5} />
          Paksa Sync Proyektor
        </button>

        <button
          type="button"
          onClick={() => onSetStageView('standby')}
          className="min-h-[48px] px-3 py-2 bg-slate-200 text-[#0B0D17] font-bold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
        >
          <MonitorPause className="w-4 h-4" strokeWidth={2.5} />
          Layar Standby
        </button>

        <button
          type="button"
          onClick={() => {
            onSetStageView('podium');
            onPlaySfx('fanfare');
          }}
          className="min-h-[48px] px-3 py-2 bg-[#FACC15] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
        >
          <Trophy className="w-4 h-4" strokeWidth={2.5} />
          Tampilkan Podium
        </button>
      </div>

      {/* Soundboard SFX */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t-2 border-slate-200">
        <button
          type="button"
          onClick={() => onPlaySfx('drumroll')}
          className="min-h-[48px] px-3 py-2 bg-purple-500 text-white font-bold text-sm arcade-border rounded active:translate-y-[2px] cursor-pointer"
        >
          Drumroll
        </button>
        <button
          type="button"
          onClick={() => onPlaySfx('applause')}
          className="min-h-[48px] px-3 py-2 bg-emerald-500 text-white font-bold text-sm arcade-border rounded active:translate-y-[2px] cursor-pointer"
        >
          Applause
        </button>
        <button
          type="button"
          onClick={() => onPlaySfx('wrong')}
          className="min-h-[48px] px-3 py-2 bg-red-500 text-white font-bold text-sm arcade-border rounded active:translate-y-[2px] cursor-pointer"
        >
          Tetot (Salah)
        </button>
        <button
          type="button"
          onClick={() => onPlaySfx('fanfare')}
          className="min-h-[48px] px-3 py-2 bg-amber-500 text-[#0B0D17] font-bold text-sm arcade-border rounded active:translate-y-[2px] cursor-pointer"
        >
          Fanfare
        </button>
      </div>
    </section>
  );
}
