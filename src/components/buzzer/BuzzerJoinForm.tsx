'use client';

import React, { useState } from 'react';
import { KeyRound, RefreshCw, Users } from 'lucide-react';
import { TEAM_COLOR_ORDER, TEAM_COLOR_PALETTES } from '@/lib/constants';
import type { Team } from '@/types/game';

interface BuzzerJoinFormProps {
  expectedPin: string;
  teams: Team[];
  isConnected: boolean;
  onRequestSync: () => void;
  onJoinTeam: (teamId: string) => void;
}

export function BuzzerJoinForm({
  expectedPin,
  teams,
  isConnected,
  onRequestSync,
  onJoinTeam,
}: BuzzerJoinFormProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinVerified, setPinVerified] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (cleaned.length !== 4) {
      setErrorMsg('Masukkan 4 digit PIN dari Host.');
      return;
    }
    if (cleaned !== expectedPin) {
      setErrorMsg('PIN salah. Periksa PIN di layar Host.');
      return;
    }
    setErrorMsg(null);
    setPinVerified(true);
  };

  return (
    <div className="w-full max-w-md bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg arcade-bevel p-6 sm:p-7">
      <div className="text-center mb-6">
        <p className="font-arcade text-[10px] text-[#3140A3] uppercase tracking-wider mb-2">
          GAMES PAT 29 KARAKTER LUHUR
        </p>
        <h1 className="font-arcade text-lg sm:text-xl text-[#0B0D17]">
          WEB BUZZER
        </h1>
        <p className="font-host text-[11px] font-bold text-slate-500 mt-1">
          BY GENMATEK STUDIO X ALANSLEBEWW
        </p>
      </div>

      {!pinVerified ? (
        <form onSubmit={handleVerifyPin} className="space-y-4">
          <div>
            <label className="flex items-center gap-2 font-host text-xs font-extrabold uppercase text-slate-600 mb-2">
              <KeyRound className="w-4 h-4 text-[#3140A3]" strokeWidth={2.5} />
              Masukkan PIN Sesi (4 Digit)
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                setErrorMsg(null);
              }}
              placeholder="2027"
              className="w-full min-h-[56px] px-4 bg-slate-50 arcade-border font-arcade text-2xl text-center tracking-[0.4em] focus:outline-none focus:ring-4 focus:ring-[#38BDF8]"
              autoFocus
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-bold text-red-600 text-center">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[54px] bg-[#38BDF8] text-[#0B0D17] font-arcade text-xs arcade-border arcade-shadow active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-transform cursor-pointer"
          >
            MASUK RUANGAN
          </button>

          <div className="pt-2 flex items-center justify-between text-xs font-host text-slate-500">
            <span>{isConnected ? 'Terhubung ke Room' : 'Menunggu koneksi...'}</span>
            <button
              type="button"
              onClick={onRequestSync}
              className="inline-flex items-center gap-1 font-bold text-[#3140A3] hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Sync
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-host text-xs font-extrabold uppercase text-slate-700">
              <Users className="w-4 h-4 text-[#3140A3]" strokeWidth={2.5} />
              Pilih Tim Kamu
            </span>
            <button
              type="button"
              onClick={onRequestSync}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#3140A3] hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Tim
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {teams.map((team, idx) => {
              const palette =
                TEAM_COLOR_PALETTES[
                  team.colorKey ?? TEAM_COLOR_ORDER[idx % TEAM_COLOR_ORDER.length]
                ];

              return (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => onJoinTeam(team.id)}
                  style={{
                    backgroundColor: palette.bg,
                    color: palette.text,
                  }}
                  className="w-full min-h-[58px] px-4 py-3 arcade-border arcade-shadow flex items-center justify-between font-host font-extrabold text-base active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-transform cursor-pointer"
                >
                  <span>{team.name}</span>
                  <span className="font-arcade text-xs px-2 py-1 bg-black/15 rounded">
                    PILIH
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
