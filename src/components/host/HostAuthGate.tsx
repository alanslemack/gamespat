'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Lock, KeyRound, ArrowLeft } from 'lucide-react';

interface HostAuthGateProps {
  expectedPin: string;
  onUnlock: () => void;
}

export function HostAuthGate({ expectedPin, onUnlock }: HostAuthGateProps) {
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() !== expectedPin) {
      setErrorMsg('PIN Operator salah! Akses ditolak.');
      return;
    }
    setErrorMsg(null);
    onUnlock();
  };

  return (
    <main className="min-h-screen bg-[#0F172A] text-white font-host flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg rounded-xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 bg-[#FFD166] arcade-border rounded-xl flex items-center justify-center mb-3">
            <Lock className="w-7 h-7 text-[#0B0D17]" strokeWidth={2.5} />
          </div>
          <p className="font-arcade text-[10px] text-[#3140A3] mb-1.5">
            BY GENMATEK STUDIO X ALANSLEBEWW
          </p>
          <h1 className="font-arcade text-sm sm:text-base text-[#0B0D17] leading-relaxed">
            AKSES OPERATOR • GAMES PAT
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-xs font-extrabold uppercase text-slate-600 mb-1.5">
              <KeyRound className="w-4 h-4 text-[#3140A3]" strokeWidth={2.5} />
              PIN Rahasia Operator
            </label>
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="Masukkan PIN Operator..."
              className="w-full min-h-[52px] px-4 bg-slate-50 arcade-border rounded font-mono-soal font-bold text-lg tracking-widest text-center focus:outline-none focus:ring-4 focus:ring-[#38BDF8]"
              autoFocus
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-extrabold text-red-600 text-center bg-red-50 border-2 border-red-300 rounded py-2 px-3">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[52px] bg-[#FFD166] text-[#0B0D17] font-arcade text-xs arcade-border arcade-shadow rounded active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform cursor-pointer"
          >
            BUKA PANEL HOST
          </button>
        </form>

        <div className="mt-6 pt-4 border-t-2 border-slate-200 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#3140A3] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Halaman Peserta (/)
          </Link>
        </div>
      </div>
    </main>
  );
}
