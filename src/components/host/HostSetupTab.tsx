'use client';

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  RotateCcw,
  Package,
  AlertTriangle,
  KeyRound,
  Users,
  Copy,
  Check,
} from 'lucide-react';
import {
  MAX_TEAMS,
  MIN_TEAMS,
  TEAM_COLOR_ORDER,
  TEAM_COLOR_PALETTES,
} from '@/lib/constants';
import type { GameState, Question, Team } from '@/types/game';

interface HostSetupTabProps {
  state: GameState;
  questions: Question[];
  onUpdateSessionMeta: (sessionTitle: string, pin: string) => void;
  onAddTeam: () => void;
  onRemoveTeam: (teamId: string) => void;
  onRenameTeam: (teamId: string, name: string) => void;
  onResetScoresOnly: () => void;
  onGeneratePacks: (packCount: number, questionsPerPack: number) => void;
  onResetUsedQuestions: () => void;
}

export function HostSetupTab({
  state,
  questions,
  onUpdateSessionMeta,
  onAddTeam,
  onRemoveTeam,
  onRenameTeam,
  onResetScoresOnly,
  onGeneratePacks,
  onResetUsedQuestions,
}: HostSetupTabProps) {
  const [packCount, setPackCount] = useState<number>(6);
  const [questionsPerPack, setQuestionsPerPack] = useState<number>(5);
  const [confirmResetUsed, setConfirmResetUsed] = useState(false);
  const [copiedParticipantLink, setCopiedParticipantLink] = useState(false);

  const handleCopyParticipantLink = async () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/buzzer`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedParticipantLink(true);
      window.setTimeout(() => setCopiedParticipantLink(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const totalPgCount = questions.filter(
    (q) => q.mode === 'pg_text' || q.mode === 'pg_image'
  ).length;
  const totalTebakGayaCount = questions.filter(
    (q) => q.mode === 'tebak_gaya'
  ).length;
  const totalSebutKataCount = questions.filter(
    (q) => q.mode === 'sebut_kata'
  ).length;

  const usedSet = new Set(state.usedQuestionIds);
  const unusedQuestions = questions.filter((q) => !usedSet.has(q.id));
  const unusedPgCount = unusedQuestions.filter(
    (q) => q.mode === 'pg_text' || q.mode === 'pg_image'
  ).length;
  const unusedPgImageCount = unusedQuestions.filter(
    (q) => q.mode === 'pg_image'
  ).length;
  const unusedTebakGayaCount = unusedQuestions.filter(
    (q) => q.mode === 'tebak_gaya'
  ).length;
  const unusedSebutKataCount = unusedQuestions.filter(
    (q) => q.mode === 'sebut_kata'
  ).length;

  return (
    <div className="space-y-6">
      {/* Pengaturan Sesi & PIN */}
      <section className="bg-white text-[#0B0D17] arcade-border arcade-shadow p-4 sm:p-5 rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#3140A3]" strokeWidth={2.5} />
            <h2 className="text-lg font-extrabold tracking-tight">
              Pengaturan Babak &amp; PIN
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopyParticipantLink}
            className="min-h-[44px] px-3.5 py-2 bg-[#38BDF8] text-[#0B0D17] font-extrabold text-xs arcade-border rounded flex items-center gap-1.5 cursor-pointer"
          >
            {copiedParticipantLink ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2.5} /> Link Peserta Disalin!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" strokeWidth={2.5} /> Salin Link Peserta
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Judul Babak Aktif
            </label>
            <input
              type="text"
              value={state.sessionTitle}
              onChange={(e) => onUpdateSessionMeta(e.target.value, state.pin)}
              placeholder="Contoh: Babak 1 • Pemanasan"
              className="w-full min-h-[48px] px-3 py-2 bg-slate-50 arcade-border rounded font-semibold text-base focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              PIN Buzzer (4 Digit)
            </label>
            <input
              type="text"
              maxLength={4}
              inputMode="numeric"
              value={state.pin}
              onChange={(e) =>
                onUpdateSessionMeta(
                  state.sessionTitle,
                  e.target.value.replace(/\D/g, '').slice(0, 4)
                )
              }
              placeholder="2027"
              className="w-full min-h-[48px] px-3 py-2 bg-slate-50 arcade-border rounded font-mono-soal font-bold text-lg tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            />
          </div>
        </div>
      </section>

      {/* Manajemen Tim Dinamis (2-6 Tim) */}
      <section className="bg-white text-[#0B0D17] arcade-border arcade-shadow p-4 sm:p-5 rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#3140A3]" strokeWidth={2.5} />
            <h2 className="text-lg font-extrabold tracking-tight">
              Tim Peserta ({state.teams.length}/{MAX_TEAMS})
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAddTeam}
              disabled={state.teams.length >= MAX_TEAMS}
              className="min-h-[48px] px-4 py-2 bg-[#34D399] text-[#0B0D17] font-bold text-sm arcade-border arcade-shadow rounded flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={3} />
              Tambah Tim
            </button>

            <button
              type="button"
              onClick={onResetScoresOnly}
              className="min-h-[48px] px-4 py-2 bg-[#FFD166] text-[#0B0D17] font-bold text-sm arcade-border arcade-shadow rounded flex items-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={2.5} />
              Reset Skor Saja (Lanjut Babak Baru)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {state.teams.map((team: Team, idx: number) => {
            const palette =
              TEAM_COLOR_PALETTES[
                team.colorKey ?? TEAM_COLOR_ORDER[idx % TEAM_COLOR_ORDER.length]
              ];

            return (
              <div
                key={team.id}
                className="flex items-center gap-2.5 p-2.5 bg-slate-50 arcade-border rounded"
              >
                <span
                  className="w-9 h-9 shrink-0 rounded arcade-border flex items-center justify-center font-arcade text-xs"
                  style={{
                    backgroundColor: palette.bg,
                    color: palette.text,
                  }}
                  title={`Warna ${palette.label}`}
                >
                  {idx + 1}
                </span>

                <input
                  type="text"
                  value={team.name}
                  onChange={(e) => onRenameTeam(team.id, e.target.value)}
                  className="flex-1 min-w-0 min-h-[44px] px-3 bg-white border-2 border-slate-300 rounded font-bold text-sm focus:outline-none focus:border-[#0B0D17]"
                />

                <span className="text-xs font-extrabold px-2 py-1 bg-slate-200 rounded shrink-0">
                  {team.score}
                </span>

                <button
                  type="button"
                  onClick={() => onRemoveTeam(team.id)}
                  disabled={state.teams.length <= MIN_TEAMS}
                  title="Hapus Tim"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-red-100 text-red-700 border-2 border-[#0B0D17] rounded disabled:opacity-30 disabled:cursor-not-allowed hover:bg-red-200 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={2.5} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Generator Paket Soal (Stratified Shuffle) */}
      <section className="bg-white text-[#0B0D17] arcade-border arcade-shadow p-4 sm:p-5 rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#3140A3]" strokeWidth={2.5} />
            <h2 className="text-lg font-extrabold tracking-tight">
              Generator Kapsul Paket Soal
            </h2>
          </div>

          <div className="px-3 py-1.5 bg-[#0B0D17] text-[#FACC15] rounded font-bold text-xs">
            Total: {questions.length} | PG: {totalPgCount} | Tebak Gaya:{' '}
            {totalTebakGayaCount} | Sebut Kata: {totalSebutKataCount}
          </div>
        </div>

        {/* Indikator Sisa Soal */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          <div className="p-2.5 bg-indigo-50 border-2 border-[#0B0D17] rounded">
            <div className="text-[11px] font-bold text-slate-600 uppercase">
              PG Tersedia
            </div>
            <div className="text-lg font-extrabold text-[#253185]">
              {unusedPgCount} soal
            </div>
          </div>
          <div className="p-2.5 bg-sky-50 border-2 border-[#0B0D17] rounded">
            <div className="text-[11px] font-bold text-slate-600 uppercase">
              PG Gambar
            </div>
            <div className="text-lg font-extrabold text-sky-800">
              {unusedPgImageCount} soal
            </div>
          </div>
          <div className="p-2.5 bg-amber-50 border-2 border-[#0B0D17] rounded">
            <div className="text-[11px] font-bold text-slate-600 uppercase">
              Tebak Gaya
            </div>
            <div className="text-lg font-extrabold text-amber-800">
              {unusedTebakGayaCount} soal
            </div>
          </div>
          <div className="p-2.5 bg-emerald-50 border-2 border-[#0B0D17] rounded">
            <div className="text-[11px] font-bold text-slate-600 uppercase">
              Sebut Kata
            </div>
            <div className="text-lg font-extrabold text-emerald-800">
              {unusedSebutKataCount} soal
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Jumlah Paket
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={packCount}
              onChange={(e) =>
                setPackCount(Math.max(1, Math.min(12, Number(e.target.value) || 1)))
              }
              className="w-full min-h-[48px] px-3 bg-slate-50 arcade-border rounded font-bold text-base"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Soal per Paket
            </label>
            <input
              type="number"
              min={1}
              max={15}
              value={questionsPerPack}
              onChange={(e) =>
                setQuestionsPerPack(
                  Math.max(1, Math.min(15, Number(e.target.value) || 1))
                )
              }
              className="w-full min-h-[48px] px-3 bg-slate-50 arcade-border rounded font-bold text-base"
            />
          </div>

          <button
            type="button"
            onClick={() => onGeneratePacks(packCount, questionsPerPack)}
            disabled={unusedPgCount === 0}
            className="min-h-[48px] px-4 py-2 bg-[#38BDF8] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 disabled:opacity-40 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform cursor-pointer"
          >
            <Package className="w-4 h-4" strokeWidth={2.5} />
            Acak & Segel Paket
          </button>
        </div>

        {state.packs.length > 0 && (
          <p className="mt-3 text-xs font-semibold text-emerald-700">
            Saat ini terdapat {state.packs.length} paket tersegel siap dipilih di Tab Kendali Live.
          </p>
        )}

        {/* Tombol Darurat Reset Riwayat Soal Terpakai */}
        <div className="mt-5 pt-4 border-t-2 border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            Soal sudah terpakai: <strong>{state.usedQuestionIds.length}</strong> /{' '}
            {questions.length}
          </div>

          {!confirmResetUsed ? (
            <button
              type="button"
              onClick={() => setConfirmResetUsed(true)}
              className="min-h-[48px] px-4 py-2 bg-red-100 text-red-800 font-bold text-xs arcade-border rounded flex items-center gap-2 hover:bg-red-200 cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4" strokeWidth={2.5} />
              Reset Riwayat Soal Terpakai
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetUsedQuestions();
                  setConfirmResetUsed(false);
                }}
                className="min-h-[48px] px-4 py-2 bg-red-600 text-white font-bold text-xs arcade-border rounded cursor-pointer"
              >
                Ya, Reset Semua Riwayat!
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetUsed(false)}
                className="min-h-[48px] px-3 py-2 bg-slate-200 text-[#0B0D17] font-bold text-xs arcade-border rounded cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
