'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeOff,
  Monitor,
  ChevronLeft,
  ChevronRight,
  BellRing,
  CheckCircle2,
  XCircle,
  PackageOpen,
  Shuffle,
  UserCheck,
  Lock,
  Unlock,
  AlertTriangle,
} from 'lucide-react';
import { TEAM_COLOR_ORDER, TEAM_COLOR_PALETTES } from '@/lib/constants';
import { HostQuickScoreGrid } from '@/components/host/HostQuickScoreGrid';
import { HostSoundboard } from '@/components/host/HostSoundboard';
import type {
  GameState,
  Question,
  QuestionDifficulty,
  QuestionMode,
  QuestionOptionKey,
  ScoreHistoryEntry,
  SfxName,
  StageViewMode,
} from '@/types/game';

interface HostLiveTabProps {
  state: GameState;
  questions: Question[];
  currentQuestion: Question | null;
  onSetStageView: (mode: StageViewMode) => void;
  onClaimPack: (packId: string) => void;
  onUnclaimPack: (packId: string) => void;
  onOpenPack: (packId: string, questionIndex?: number) => void;
  onNavigatePackQuestion: (direction: 'prev' | 'next') => void;
  onDrawQuickQuestion: (
    mode: QuestionMode | QuestionMode[],
    difficulty?: QuestionDifficulty
  ) => void;
  onShowQuestionOnStage: () => void;
  onToggleShowLetter: () => void;
  onRevealAnswer: () => void;
  onTimerControl: (action: 'start' | 'pause' | 'reset', presetSeconds?: number) => void;
  onTriggerJackpotSpin: () => void;
  onClearJackpot: () => void;
  onArmBuzzer: (keepLockout: boolean) => void;
  onManualSelectWinner: (teamId: string) => void;
  onJudgeBuzzerAnswer: (isCorrect: boolean) => void;
  onSelectActiveTeam: (teamId: string) => void;
  onAdjustScore: (teamId: string, delta: number, reason: string) => void;
  onUndoScore: () => void;
  onForceSync: () => void;
  onPlaySfx: (sfx: SfxName) => void;
  onToggleBgm: () => void;
}

export function HostLiveTab({
  state,
  currentQuestion,
  onSetStageView,
  onClaimPack,
  onUnclaimPack,
  onOpenPack,
  onNavigatePackQuestion,
  onDrawQuickQuestion,
  onShowQuestionOnStage,
  onToggleShowLetter,
  onRevealAnswer,
  onTimerControl,
  onTriggerJackpotSpin,
  onClearJackpot,
  onArmBuzzer,
  onManualSelectWinner,
  onJudgeBuzzerAnswer,
  onSelectActiveTeam,
  onAdjustScore,
  onUndoScore,
  onForceSync,
  onPlaySfx,
  onToggleBgm,
}: HostLiveTabProps) {
  const [selectedUnclaimedPackId, setSelectedUnclaimedPackId] = useState<
    string | null
  >(null);
  const [previewImgSrc, setPreviewImgSrc] = useState<string | null>(
    currentQuestion?.imageUrl ?? null
  );

  useEffect(() => {
    setPreviewImgSrc(currentQuestion?.imageUrl ?? null);
  }, [currentQuestion?.id, currentQuestion?.imageUrl]);

  const activePack =
    state.packs.find((p) => p.id === state.activePackId) ?? null;
  const activeTeam =
    state.teams.find((t) => t.id === state.activeTeamId) ?? null;
  const activeTeamPalette = activeTeam
    ? TEAM_COLOR_PALETTES[activeTeam.colorKey]
    : null;
  const winnerTeam =
    state.teams.find((t) => t.id === state.buzzer.winnerTeamId) ?? null;

  const selectedUnclaimedPack =
    state.packs.find(
      (p) => p.id === selectedUnclaimedPackId && !p.claimedByTeamId
    ) ?? null;

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      {/* 1. Kontrol Paket 3 Langkah Super Jelas */}
      <section className="bg-white text-[#0B0D17] arcade-border arcade-shadow p-4 sm:p-5 rounded-lg space-y-4">
        <div className="flex items-center gap-2">
          <PackageOpen className="w-5 h-5 text-[#3140A3]" strokeWidth={2.5} />
          <h2 className="text-base sm:text-lg font-extrabold">
            Alur Paket Soal (3 Langkah)
          </h2>
        </div>

        {/* LANGKAH 1: Pilih Tim Giliran */}
        <div className="p-3.5 bg-slate-50 arcade-border rounded-lg space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-[#3140A3]">
              Langkah 1 — Pilih Tim Giliran
            </span>

            {activeTeam && activeTeamPalette ? (
              <span
                style={{
                  backgroundColor: activeTeamPalette.bg,
                  color: activeTeamPalette.text,
                }}
                className="px-3 py-1 arcade-border rounded font-extrabold text-xs"
              >
                Giliran Saat Ini: {activeTeam.name.toUpperCase()}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-300 text-[#0B0D17] arcade-border rounded font-extrabold text-xs">
                <AlertTriangle className="w-3.5 h-3.5" />
                Pilih tim giliran dulu di bawah!
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {state.teams.map((team, idx) => {
              const pal =
                TEAM_COLOR_PALETTES[
                  team.colorKey ?? TEAM_COLOR_ORDER[idx % TEAM_COLOR_ORDER.length]
                ];
              const isActive = team.id === state.activeTeamId;

              return (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => onSelectActiveTeam(team.id)}
                  style={{
                    backgroundColor: isActive ? pal.bg : '#FFFFFF',
                    color: isActive ? pal.text : '#0B0D17',
                  }}
                  className={`min-h-[44px] px-3.5 py-1.5 arcade-border rounded font-extrabold text-xs transition-all cursor-pointer ${
                    isActive ? 'ring-2 ring-[#0B0D17] arcade-shadow' : 'hover:bg-slate-100'
                  }`}
                >
                  {team.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* LANGKAH 2: Tampilkan & Kunci Paket */}
        <div className="p-3.5 bg-slate-50 arcade-border rounded-lg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-[#3140A3]">
              Langkah 2 — Tampilkan &amp; Kunci Paket
            </span>

            <button
              type="button"
              onClick={() => onSetStageView('pack_select')}
              className="min-h-[48px] px-4 py-2 bg-[#38BDF8] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
            >
              <Monitor className="w-4 h-4" strokeWidth={2.5} />
              Tampilkan Pilihan Paket ke Proyektor
            </button>
          </div>

          {state.packs.length === 0 ? (
            <div className="p-3 bg-white border-2 border-dashed border-slate-300 rounded text-xs font-semibold text-slate-600">
              Belum ada paket tersegel. Buka tab <strong>Setup Pertandingan</strong> untuk klik &quot;Acak &amp; Segel Paket&quot;.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {state.packs.map((pack) => {
                  const owner = state.teams.find(
                    (t) => t.id === pack.claimedByTeamId
                  );
                  const isActivePack = pack.id === state.activePackId;
                  const isPendingSelect =
                    pack.id === selectedUnclaimedPackId && !pack.claimedByTeamId;

                  return (
                    <div
                      key={pack.id}
                      className={`p-2.5 rounded arcade-border flex flex-col justify-between gap-2 ${
                        isActivePack
                          ? 'bg-[#FFD166] ring-2 ring-[#0B0D17]'
                          : isPendingSelect
                          ? 'bg-sky-100 ring-2 ring-[#38BDF8]'
                          : owner
                          ? 'bg-slate-200'
                          : 'bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!pack.claimedByTeamId) {
                            setSelectedUnclaimedPackId(pack.id);
                          } else {
                            onOpenPack(pack.id, 0);
                          }
                        }}
                        className="text-left cursor-pointer"
                      >
                        <div className="font-arcade text-[11px]">{pack.label}</div>
                        <div className="text-[11px] font-bold text-slate-700 mt-1 truncate">
                          {owner
                            ? `Milik ${owner.name}`
                            : `${pack.questionIds.length} soal • Tersedia`}
                        </div>
                      </button>

                      {owner && (
                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-300">
                          <button
                            type="button"
                            onClick={() => onOpenPack(pack.id, 0)}
                            className="text-[11px] font-extrabold text-[#3140A3] hover:underline cursor-pointer"
                          >
                            Buka Soal
                          </button>
                          <button
                            type="button"
                            onClick={() => onUnclaimPack(pack.id)}
                            title="Lepas Kunci Paket"
                            className="p-1 text-red-700 hover:bg-red-100 rounded cursor-pointer"
                          >
                            <Unlock className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {selectedUnclaimedPack && (
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!activeTeam}
                    onClick={() => {
                      onClaimPack(selectedUnclaimedPack.id);
                      setSelectedUnclaimedPackId(null);
                    }}
                    className="min-h-[48px] px-5 py-2 bg-[#22C55E] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center gap-2 disabled:opacity-40 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" strokeWidth={2.5} />
                    Kunci {selectedUnclaimedPack.label} untuk{' '}
                    {activeTeam ? activeTeam.name : '(Pilih Tim Dulu)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedUnclaimedPackId(null)}
                    className="min-h-[48px] px-3 py-2 bg-slate-200 text-[#0B0D17] font-bold text-xs arcade-border rounded cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* LANGKAH 3: Jalankan Soal Paket */}
        <div className="p-3.5 bg-slate-50 arcade-border rounded-lg space-y-3">
          <span className="block text-xs font-extrabold uppercase text-[#3140A3]">
            Langkah 3 — Jalankan Soal Paket
          </span>

          {!activePack ? (
            <p className="text-xs font-semibold text-slate-600">
              Kunci atau buka salah satu paket di Langkah 2 untuk menampilkan daftar soalnya di sini.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold">
                  {activePack.label} — Soal{' '}
                  <span className="text-[#3140A3]">
                    {state.activePackQuestionIndex + 1} /{' '}
                    {activePack.questionIds.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigatePackQuestion('prev')}
                    disabled={state.activePackQuestionIndex <= 0}
                    className="min-h-[48px] px-4 bg-white font-bold text-sm arcade-border rounded flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={2.5} />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePackQuestion('next')}
                    disabled={
                      state.activePackQuestionIndex >=
                      activePack.questionIds.length - 1
                    }
                    className="min-h-[48px] px-4 bg-white font-bold text-sm arcade-border rounded flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* Pills Soal 1..N */}
              <div className="flex flex-wrap gap-2">
                {activePack.questionIds.map((qId, qIdx) => {
                  const isCurrent = qIdx === state.activePackQuestionIndex;
                  return (
                    <button
                      key={qId}
                      type="button"
                      onClick={() => onOpenPack(activePack.id, qIdx)}
                      className={`min-h-[44px] px-3.5 rounded arcade-border font-extrabold text-xs cursor-pointer ${
                        isCurrent
                          ? 'bg-[#253185] text-white'
                          : 'bg-white text-[#0B0D17] hover:bg-indigo-50'
                      }`}
                    >
                      Soal {qIdx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onShowQuestionOnStage}
                disabled={!currentQuestion}
                className="w-full min-h-[52px] px-5 py-2.5 bg-[#FFD166] text-[#0B0D17] font-extrabold text-sm sm:text-base arcade-border arcade-shadow rounded flex items-center justify-center gap-2 disabled:opacity-40 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
              >
                <Monitor className="w-5 h-5" strokeWidth={2.5} />
                TAMPILKAN SOAL KE PROYEKTOR
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Tarik Soal Cepat (Di Luar Paket) */}
      <section className="bg-white text-[#0B0D17] arcade-border arcade-shadow p-4 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <Shuffle className="w-5 h-5 text-[#3140A3]" strokeWidth={2.5} />
          <h2 className="text-base font-extrabold">
            Tarik Soal Acak Cepat (Di Luar Paket)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onDrawQuickQuestion(['pg_text', 'pg_image'], 'hard')}
            className="min-h-[48px] px-4 py-2 bg-[#A855F7] text-white font-extrabold text-sm arcade-border arcade-shadow rounded active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            Tarik Jackpot (Hard)
          </button>
          <button
            type="button"
            onClick={() => onDrawQuickQuestion('tebak_gaya')}
            className="min-h-[48px] px-4 py-2 bg-[#FB923C] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            Tarik Tebak Gaya
          </button>
          <button
            type="button"
            onClick={() => onDrawQuickQuestion('sebut_kata')}
            className="min-h-[48px] px-4 py-2 bg-[#34D399] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            Tarik Sebut Kata
          </button>
        </div>
      </section>

      {/* 3. Kotak Rahasia Host + Kontrol Proyektor & Timer */}
      <section className="bg-amber-50 text-[#0B0D17] arcade-border-4 arcade-shadow p-4 rounded-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 bg-[#0B0D17] text-[#FFD166] font-arcade text-[10px] rounded">
              KOTAK RAHASIA HOST
            </span>
            {currentQuestion && (
              <>
                <span className="px-2 py-0.5 bg-white border-2 border-[#0B0D17] text-xs font-extrabold uppercase rounded">
                  {currentQuestion.mode}
                </span>
                {currentQuestion.difficulty && (
                  <span className="px-2 py-0.5 bg-indigo-100 border-2 border-[#0B0D17] text-xs font-bold uppercase rounded">
                    {currentQuestion.difficulty}
                  </span>
                )}
                {currentQuestion.character && (
                  <span className="px-2 py-0.5 bg-emerald-100 border-2 border-[#0B0D17] text-xs font-bold rounded">
                    {currentQuestion.character}
                  </span>
                )}
              </>
            )}
          </div>

          <div className="font-arcade text-lg px-3 py-1 bg-white arcade-border rounded">
            {formatTimer(state.timer.remainingSeconds)}
          </div>
        </div>

        {!currentQuestion ? (
          <div className="p-4 bg-white arcade-border rounded text-sm font-semibold text-slate-600">
            Pilih paket soal atau tekan salah satu tombol Tarik Soal Acak di atas.
          </div>
        ) : (
          <div className="space-y-3">
            {currentQuestion.mode === 'pg_image' && previewImgSrc && (
              <div className="bg-white arcade-border p-2 rounded max-w-xs aspect-video flex items-center justify-center">
                <img
                  src={previewImgSrc}
                  alt="Preview soal"
                  onError={() => {
                    if (previewImgSrc.endsWith('.webp')) {
                      setPreviewImgSrc(previewImgSrc.replace(/\.webp$/i, '.svg'));
                    }
                  }}
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <div className="p-3.5 bg-white arcade-border rounded">
              <p className="font-bold text-base leading-snug">
                {currentQuestion.prompt}
              </p>
            </div>

            {currentQuestion.options && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(['A', 'B', 'C'] as QuestionOptionKey[]).map((optKey) => {
                  const isCorrect = currentQuestion.correctOption === optKey;
                  const optText = currentQuestion.options?.[optKey];
                  if (!optText) return null;

                  return (
                    <div
                      key={optKey}
                      className={`p-3 arcade-border rounded text-sm font-bold ${
                        isCorrect
                          ? 'bg-emerald-300 ring-2 ring-emerald-700'
                          : 'bg-white'
                      }`}
                    >
                      <span className="font-arcade text-xs mr-2">{optKey}.</span>
                      <span>{optText}</span>
                      {isCorrect && (
                        <span className="block text-[11px] font-extrabold text-emerald-900 mt-1">
                          ✓ KUNCI JAWABAN
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {currentQuestion.mode === 'tebak_gaya' && (
              <div className="p-3.5 bg-orange-100 arcade-border rounded space-y-1">
                <div className="text-xs font-bold uppercase text-orange-900">
                  Kata Rahasia (Hanya di Host):
                </div>
                <div className="text-lg font-extrabold text-[#0B0D17]">
                  {currentQuestion.secretWord || currentQuestion.answer}
                </div>
                {currentQuestion.clue && (
                  <div className="text-xs font-semibold text-orange-900">
                    Clue: {currentQuestion.clue}
                  </div>
                )}
              </div>
            )}

            {currentQuestion.mode === 'sebut_kata' && (
              <div className="p-3.5 bg-emerald-100 arcade-border rounded space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-emerald-900">
                    Huruf Target:
                  </span>
                  <span className="px-2.5 py-0.5 bg-[#0B0D17] text-[#FACC15] font-arcade text-base rounded">
                    {currentQuestion.activeLetter || '-'}
                  </span>
                </div>
                {currentQuestion.exampleAnswers &&
                  currentQuestion.exampleAnswers.length > 0 && (
                    <div className="text-xs font-semibold text-emerald-950">
                      Contoh Jawaban:{' '}
                      {currentQuestion.exampleAnswers.join(', ')}
                    </div>
                  )}
                {currentQuestion.answer && (
                  <div className="text-xs font-semibold text-emerald-950">
                    {currentQuestion.answer}
                  </div>
                )}
              </div>
            )}

            {currentQuestion.note && (
              <div className="p-2.5 bg-white/80 border-2 border-amber-400 rounded text-xs font-semibold text-slate-700">
                <strong>Catatan Hikmah:</strong> {currentQuestion.note}
              </div>
            )}
          </div>
        )}

        {/* Kontrol Proyektor & Timer */}
        <div className="pt-3 border-t-2 border-amber-300 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onShowQuestionOnStage}
              disabled={!currentQuestion}
              className="min-h-[48px] px-4 py-2 bg-[#253185] text-white font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              <Monitor className="w-4 h-4" strokeWidth={2.5} />
              Tampilkan ke Proyektor
            </button>

            {currentQuestion?.mode === 'sebut_kata' && (
              <button
                type="button"
                onClick={onToggleShowLetter}
                className={`min-h-[48px] px-4 py-2 font-extrabold text-sm arcade-border rounded flex items-center gap-2 cursor-pointer ${
                  state.showActiveLetterOnStage
                    ? 'bg-[#34D399] text-[#0B0D17]'
                    : 'bg-white text-[#0B0D17]'
                }`}
              >
                {state.showActiveLetterOnStage ? (
                  <Eye className="w-4 h-4" strokeWidth={2.5} />
                ) : (
                  <EyeOff className="w-4 h-4" strokeWidth={2.5} />
                )}
                Tampilkan Huruf Saja
              </button>
            )}

            <button
              type="button"
              onClick={onRevealAnswer}
              disabled={!currentQuestion || state.isAnswerRevealed}
              className="min-h-[48px] px-4 py-2 bg-[#FACC15] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              <Eye className="w-4 h-4" strokeWidth={2.5} />
              Reveal Jawaban
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onTimerControl(state.timer.isRunning ? 'pause' : 'start')
              }
              className={`min-h-[48px] px-4 py-2 font-extrabold text-sm arcade-border rounded flex items-center gap-1.5 cursor-pointer ${
                state.timer.isRunning
                  ? 'bg-amber-400 text-[#0B0D17]'
                  : 'bg-emerald-500 text-white'
              }`}
            >
              {state.timer.isRunning ? (
                <>
                  <Pause className="w-4 h-4" strokeWidth={2.5} /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" strokeWidth={2.5} /> Start
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onTimerControl('reset')}
              className="min-h-[48px] px-3 py-2 bg-white text-[#0B0D17] font-bold text-sm arcade-border rounded flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={2.5} /> Reset
            </button>

            {[20, 45, 60].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onTimerControl('reset', sec)}
                className="min-h-[48px] px-3 bg-slate-200 text-[#0B0D17] font-bold text-xs arcade-border rounded cursor-pointer"
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Kontrol Buzzer, Jackpot & Penilaian */}
      <section className="bg-white text-[#0B0D17] arcade-border arcade-shadow p-4 rounded-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-[#3140A3]" strokeWidth={2.5} />
            <h2 className="text-base font-extrabold">
              Kontrol Buzzer &amp; Jackpot
            </h2>
          </div>

          {state.jackpotValue && (
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-[#FACC15] arcade-border font-arcade text-xs rounded">
                JACKPOT +{state.jackpotValue}
              </span>
              <button
                type="button"
                onClick={onClearJackpot}
                className="text-xs font-bold underline text-slate-600 cursor-pointer"
              >
                Matikan Jackpot
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={onTriggerJackpotSpin}
            className="min-h-[48px] px-4 py-2 bg-[#A855F7] text-white font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            <Sparkles className="w-4 h-4" strokeWidth={2.5} />
            Kocok Jackpot (300/400/500)
          </button>

          <button
            type="button"
            onClick={() => onArmBuzzer(false)}
            className="min-h-[48px] px-4 py-2 bg-[#38BDF8] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            <BellRing className="w-4 h-4" strokeWidth={2.5} />
            Buka Buzzer (Semua Tim)
          </button>

          <button
            type="button"
            onClick={() => onArmBuzzer(true)}
            disabled={state.buzzer.lockedOutTeamIds.length === 0}
            className="min-h-[48px] px-4 py-2 bg-amber-300 text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            Buka Ulang Buzzer ({state.buzzer.lockedOutTeamIds.length} Lockout)
          </button>
        </div>

        <div className="p-3.5 bg-slate-50 arcade-border rounded space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold">
              Status Buzzer:{' '}
              <span className="uppercase font-extrabold text-[#3140A3]">
                {state.buzzer.status}
              </span>
              {winnerTeam && (
                <span className="ml-2 px-2.5 py-1 bg-[#FACC15] arcade-border rounded font-extrabold text-xs">
                  Penjawab: {winnerTeam.name}
                </span>
              )}
            </div>
          </div>

          {winnerTeam && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onJudgeBuzzerAnswer(true)}
                className="min-h-[48px] px-4 py-2 bg-[#22C55E] text-[#0B0D17] font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" strokeWidth={2.5} />
                Benar (+{state.jackpotValue ?? 100})
              </button>

              <button
                type="button"
                onClick={() => onJudgeBuzzerAnswer(false)}
                className="min-h-[48px] px-4 py-2 bg-[#EF4444] text-white font-extrabold text-sm arcade-border arcade-shadow rounded flex items-center justify-center gap-2 cursor-pointer"
              >
                <XCircle className="w-5 h-5" strokeWidth={2.5} />
                Salah ({state.jackpotValue ? '-100 & Lockout' : '0 & Lockout'})
              </button>
            </div>
          )}

          <div className="pt-2 border-t border-slate-300">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-2">
              <UserCheck className="w-4 h-4" />
              Fallback Manual (Pilih penjawab jika HP bermasalah):
            </div>
            <div className="flex flex-wrap gap-2">
              {state.teams.map((team, idx) => {
                const palette =
                  TEAM_COLOR_PALETTES[
                    team.colorKey ?? TEAM_COLOR_ORDER[idx % TEAM_COLOR_ORDER.length]
                  ];
                const isLockedOut = state.buzzer.lockedOutTeamIds.includes(
                  team.id
                );

                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => onManualSelectWinner(team.id)}
                    disabled={isLockedOut}
                    style={{
                      backgroundColor: palette.bg,
                      color: palette.text,
                    }}
                    className="min-h-[48px] px-3 py-1.5 font-extrabold text-xs arcade-border rounded disabled:opacity-35 cursor-pointer"
                  >
                    {team.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Quick Score Grid */}
      <HostQuickScoreGrid
        teams={state.teams}
        activeTeamId={state.activeTeamId}
        onSelectActiveTeam={onSelectActiveTeam}
        onAdjustScore={onAdjustScore}
      />

      {/* 6. Soundboard & Jaring Pengaman */}
      <HostSoundboard
        scoreHistory={state.scoreHistory as ScoreHistoryEntry[]}
        bgmEnabled={state.bgmEnabled}
        onToggleBgm={onToggleBgm}
        onUndoScore={onUndoScore}
        onForceSync={onForceSync}
        onSetStageView={onSetStageView}
        onPlaySfx={onPlaySfx}
      />
    </div>
  );
}
