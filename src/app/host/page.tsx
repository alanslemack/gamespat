'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal, Radio, Wifi, WifiOff, Lock } from 'lucide-react';
import rawQuestions from '@/data/questions.json';
import {
  createDefaultGameState,
  HOST_STORAGE_KEY,
  MAX_TEAMS,
  MIN_TEAMS,
  TEAM_COLOR_ORDER,
} from '@/lib/constants';
import {
  drawRandomUnusedQuestion,
  generateBalancedPacks,
} from '@/lib/packGenerator';
import { useGameRealtime } from '@/lib/realtime';
import { HostAuthGate } from '@/components/host/HostAuthGate';
import { HostSetupTab } from '@/components/host/HostSetupTab';
import { HostLiveTab } from '@/components/host/HostLiveTab';
import type {
  GameState,
  Question,
  QuestionDifficulty,
  QuestionMode,
  SfxName,
  StageViewMode,
  Team,
} from '@/types/game';

const questions = rawQuestions as Question[];

function loadStoredState(): GameState {
  if (typeof window === 'undefined') return createDefaultGameState();

  try {
    const raw = window.localStorage.getItem(HOST_STORAGE_KEY);
    if (!raw) return createDefaultGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const fallback = createDefaultGameState();
    return {
      ...fallback,
      ...parsed,
      teams:
        Array.isArray(parsed.teams) && parsed.teams.length >= MIN_TEAMS
          ? parsed.teams
          : fallback.teams,
      packs: Array.isArray(parsed.packs) ? parsed.packs : [],
      usedQuestionIds: Array.isArray(parsed.usedQuestionIds)
        ? parsed.usedQuestionIds
        : [],
      scoreHistory: Array.isArray(parsed.scoreHistory)
        ? parsed.scoreHistory
        : [],
      buzzer: parsed.buzzer ?? fallback.buzzer,
      timer: parsed.timer ?? fallback.timer,
      bgmEnabled: parsed.bgmEnabled ?? true,
    };
  } catch {
    return createDefaultGameState();
  }
}

const HOST_UNLOCK_STORAGE_KEY = 'games_pat_host_unlocked';
const EXPECTED_HOST_PIN = process.env.NEXT_PUBLIC_HOST_PIN || '290127';

export default function HostPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        if (window.sessionStorage.getItem(HOST_UNLOCK_STORAGE_KEY) === 'true') {
          setIsUnlocked(true);
        }
      } catch {
        // Ignore storage error
      }
    }
    setAuthChecked(true);
  }, []);

  const handleUnlock = () => {
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(HOST_UNLOCK_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage error
      }
    }
    setIsUnlocked(true);
  };

  const handleLock = () => {
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(HOST_UNLOCK_STORAGE_KEY);
      } catch {
        // Ignore storage error
      }
    }
    setIsUnlocked(false);
  };

  if (!authChecked) {
    return (
      <main className="min-h-screen bg-[#0F172A] text-white font-host flex items-center justify-center p-6">
        <p className="text-sm font-semibold">Memeriksa akses operator...</p>
      </main>
    );
  }

  if (!isUnlocked) {
    return (
      <HostAuthGate expectedPin={EXPECTED_HOST_PIN} onUnlock={handleUnlock} />
    );
  }

  return <HostDashboard onLock={handleLock} />;
}

function HostDashboard({ onLock }: { onLock: () => void }) {
  const [activeTab, setActiveTab] = useState<'setup' | 'live'>('live');
  const [state, setState] = useState<GameState>(() => createDefaultGameState());
  const [isHydrated, setIsHydrated] = useState(false);

  const stateRef = useRef<GameState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const stored = loadStoredState();
    stateRef.current = stored;
    setState(stored);
    setIsHydrated(true);
  }, []);

  const commitState = useCallback(
    (updater: (prev: GameState) => GameState) => {
      setState((prev) => {
        const next: GameState = {
          ...updater(prev),
          updatedAt: Date.now(),
        };
        stateRef.current = next;
        return next;
      });
    },
    []
  );

  const { isConnected, isConfigured, isLocalReady, broadcast } =
    useGameRealtime({
      REQUEST_SYNC: () => {
        void broadcast('STATE_SYNC', { state: stateRef.current });
      },
      BUZZER_PRESS: ({ teamId }) => {
        const current = stateRef.current;
        if (current.buzzer.status !== 'armed') return;
        if (current.buzzer.lockedOutTeamIds.includes(teamId)) return;

        commitState((prev) => {
          if (prev.buzzer.status !== 'armed') return prev;
          if (prev.buzzer.lockedOutTeamIds.includes(teamId)) return prev;

          return {
            ...prev,
            buzzer: {
              ...prev.buzzer,
              status: 'locked',
              winnerTeamId: teamId,
            },
            timer: {
              ...prev.timer,
              isRunning: false,
            },
          };
        });

        void broadcast('PLAY_SFX', { sfx: 'buzz', triggeredAt: Date.now() });
      },
    });

  // Simpan ke localStorage & auto-broadcast STATE_SYNC setiap kali state berubah
  useEffect(() => {
    if (!isHydrated) return;

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(HOST_STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore quota errors
      }
    }

    if (isConnected || isLocalReady) {
      void broadcast('STATE_SYNC', { state });
    }
  }, [state, isHydrated, isConnected, isLocalReady, broadcast]);

  // Timer countdown interval (1 detik) — /stage memutar SFX tick & wrong lokal
  useEffect(() => {
    if (!state.timer.isRunning) return;

    const interval = window.setInterval(() => {
      const curr = stateRef.current;
      if (!curr.timer.isRunning) return;

      commitState((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          remainingSeconds: Math.max(0, prev.timer.remainingSeconds - 1),
          isRunning: prev.timer.remainingSeconds - 1 > 0,
          updatedAt: Date.now(),
        },
      }));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [state.timer.isRunning, commitState]);

  const currentQuestion = useMemo(() => {
    if (state.currentQuestionId) {
      return (
        questions.find((q) => q.id === state.currentQuestionId) ??
        questions[state.currentQuestionIndex] ??
        null
      );
    }
    return questions[state.currentQuestionIndex] ?? null;
  }, [state.currentQuestionId, state.currentQuestionIndex]);

  // --- Handlers: Setup Tab ---
  const handleUpdateSessionMeta = (sessionTitle: string, pin: string) => {
    commitState((prev) => ({ ...prev, sessionTitle, pin }));
  };

  const handleAddTeam = () => {
    commitState((prev) => {
      if (prev.teams.length >= MAX_TEAMS) return prev;
      const usedColors = new Set(prev.teams.map((t) => t.colorKey));
      const nextColor =
        TEAM_COLOR_ORDER.find((c) => !usedColors.has(c)) ??
        TEAM_COLOR_ORDER[prev.teams.length % TEAM_COLOR_ORDER.length];
      const nextNumber = prev.teams.length + 1;
      const newTeam: Team = {
        id: `team-${Date.now()}`,
        name: `Tim ${nextNumber}`,
        colorKey: nextColor,
        score: 0,
        avatarIndex: prev.teams.length % 5,
      };
      return {
        ...prev,
        teams: [...prev.teams, newTeam],
      };
    });
  };

  const handleRemoveTeam = (teamId: string) => {
    commitState((prev) => {
      if (prev.teams.length <= MIN_TEAMS) return prev;
      const filtered = prev.teams.filter((t) => t.id !== teamId);
      return {
        ...prev,
        teams: filtered,
        activeTeamId:
          prev.activeTeamId === teamId
            ? (filtered[0]?.id ?? null)
            : prev.activeTeamId,
      };
    });
  };

  const handleRenameTeam = (teamId: string, name: string) => {
    commitState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => (t.id === teamId ? { ...t, name } : t)),
    }));
  };

  const handleResetScoresOnly = () => {
    commitState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => ({ ...t, score: 0 })),
      scoreHistory: [],
    }));
  };

  const handleGeneratePacks = (packCount: number, questionsPerPack: number) => {
    commitState((prev) => {
      const packs = generateBalancedPacks(
        questions,
        prev.usedQuestionIds,
        packCount,
        questionsPerPack
      );
      return {
        ...prev,
        packs,
        activePackId: null,
        activePackQuestionIndex: 0,
      };
    });
  };

  const handleResetUsedQuestions = () => {
    commitState((prev) => ({
      ...prev,
      usedQuestionIds: [],
      packs: [],
      activePackId: null,
      activePackQuestionIndex: 0,
    }));
  };

  // --- Handlers: Live Tab ---
  const loadQuestionIntoState = (
    prev: GameState,
    question: Question,
    extra?: Partial<GameState>
  ): GameState => {
    const idx = questions.findIndex((q) => q.id === question.id);
    const usedSet = new Set(prev.usedQuestionIds);
    usedSet.add(question.id);
    const duration = question.timerSeconds || 20;

    return {
      ...prev,
      stageViewMode: question.hideOnStage ? 'host_only' : 'question',
      ...extra,
      currentQuestionId: question.id,
      currentQuestionIndex: idx >= 0 ? idx : prev.currentQuestionIndex,
      usedQuestionIds: Array.from(usedSet),
      isAnswerRevealed: false,
      showActiveLetterOnStage: false,
      buzzer: {
        status: 'idle',
        winnerTeamId: null,
        lockedOutTeamIds: [],
      },
      timer: {
        remainingSeconds: duration,
        totalSeconds: duration,
        isRunning: true,
        updatedAt: Date.now(),
      },
    };
  };

  const handleSetStageView = (mode: StageViewMode) => {
    commitState((prev) => ({ ...prev, stageViewMode: mode }));
  };

  const handleClaimPack = (packId: string) => {
    commitState((prev) => {
      const targetPack = prev.packs.find((p) => p.id === packId);
      if (!targetPack) return prev;

      const updatedPacks = prev.packs.map((p) =>
        p.id === packId ? { ...p, claimedByTeamId: prev.activeTeamId } : p
      );

      const firstQId = targetPack.questionIds[0];
      const firstQ = questions.find((q) => q.id === firstQId);

      if (!firstQ) {
        return {
          ...prev,
          packs: updatedPacks,
          activePackId: packId,
          activePackQuestionIndex: 0,
        };
      }

      return loadQuestionIntoState(prev, firstQ, {
        packs: updatedPacks,
        activePackId: packId,
        activePackQuestionIndex: 0,
        jackpotValue: null,
      });
    });
  };

  const handleUnclaimPack = (packId: string) => {
    commitState((prev) => ({
      ...prev,
      packs: prev.packs.map((p) =>
        p.id === packId ? { ...p, claimedByTeamId: null } : p
      ),
      activePackId: prev.activePackId === packId ? null : prev.activePackId,
    }));
  };

  const handleOpenPack = (packId: string, questionIndex = 0) => {
    commitState((prev) => {
      const targetPack = prev.packs.find((p) => p.id === packId);
      if (!targetPack) return prev;

      const safeIdx = Math.max(
        0,
        Math.min(targetPack.questionIds.length - 1, questionIndex)
      );
      const qId = targetPack.questionIds[safeIdx];
      const q = questions.find((item) => item.id === qId);

      if (!q) {
        return {
          ...prev,
          activePackId: packId,
          activePackQuestionIndex: safeIdx,
        };
      }

      return loadQuestionIntoState(prev, q, {
        activePackId: packId,
        activePackQuestionIndex: safeIdx,
        jackpotValue: null,
      });
    });
  };

  const handleNavigatePackQuestion = (direction: 'prev' | 'next') => {
    commitState((prev) => {
      const activePack = prev.packs.find((p) => p.id === prev.activePackId);
      if (!activePack) return prev;

      const nextIndex =
        direction === 'next'
          ? Math.min(
              activePack.questionIds.length - 1,
              prev.activePackQuestionIndex + 1
            )
          : Math.max(0, prev.activePackQuestionIndex - 1);

      const qId = activePack.questionIds[nextIndex];
      const q = questions.find((item) => item.id === qId);
      if (!q) return prev;

      return loadQuestionIntoState(prev, q, {
        activePackQuestionIndex: nextIndex,
      });
    });
  };

  const handleDrawQuickQuestion = (
    mode: QuestionMode | QuestionMode[],
    difficulty?: QuestionDifficulty
  ) => {
    commitState((prev) => {
      const drawn = drawRandomUnusedQuestion(
        questions,
        prev.usedQuestionIds,
        mode,
        difficulty
      );
      if (!drawn) return prev;

      return loadQuestionIntoState(prev, drawn, {
        activePackId: null,
        activePackQuestionIndex: 0,
      });
    });
  };

  const handleShowQuestionOnStage = () => {
    if (!currentQuestion) return;
    const duration = currentQuestion.timerSeconds || 20;
    commitState((prev) => ({
      ...prev,
      stageViewMode: currentQuestion.hideOnStage ? 'host_only' : 'question',
      isAnswerRevealed: false,
      buzzer: {
        status: 'idle',
        winnerTeamId: null,
        lockedOutTeamIds: [],
      },
      timer: {
        remainingSeconds: duration,
        totalSeconds: duration,
        isRunning: true,
        updatedAt: Date.now(),
      },
    }));
  };

  const handleToggleShowLetter = () => {
    commitState((prev) => ({
      ...prev,
      showActiveLetterOnStage: !prev.showActiveLetterOnStage,
    }));
  };

  const handleRevealAnswer = () => {
    commitState((prev) => ({
      ...prev,
      isAnswerRevealed: true,
      timer: { ...prev.timer, isRunning: false },
    }));
    void broadcast('PLAY_SFX', { sfx: 'correct', triggeredAt: Date.now() });
  };

  const handleTimerControl = (
    action: 'start' | 'pause' | 'reset',
    presetSeconds?: number
  ) => {
    commitState((prev) => {
      if (action === 'start') {
        return {
          ...prev,
          timer: { ...prev.timer, isRunning: true },
        };
      }
      if (action === 'pause') {
        return {
          ...prev,
          timer: { ...prev.timer, isRunning: false },
        };
      }
      const nextTotal =
        presetSeconds ?? currentQuestion?.timerSeconds ?? prev.timer.totalSeconds;
      return {
        ...prev,
        timer: {
          remainingSeconds: nextTotal,
          totalSeconds: nextTotal,
          isRunning: false,
        },
      };
    });
  };

  const handleTriggerJackpotSpin = () => {
    const choices: Array<300 | 400 | 500> = [300, 400, 500];
    const targetPoints = choices[Math.floor(Math.random() * choices.length)];

    commitState((prev) => ({
      ...prev,
      jackpotValue: targetPoints,
      stageViewMode: 'jackpot',
    }));

    void broadcast('TRIGGER_JACKPOT_SPIN', {
      targetPoints,
      triggeredAt: Date.now(),
    });
    void broadcast('PLAY_SFX', { sfx: 'drumroll', triggeredAt: Date.now() });
  };

  const handleClearJackpot = () => {
    commitState((prev) => ({ ...prev, jackpotValue: null }));
  };

  const handleArmBuzzer = (keepLockout: boolean) => {
    commitState((prev) => {
      const lockedOut = keepLockout ? prev.buzzer.lockedOutTeamIds : [];
      void broadcast('BUZZER_ARM', {
        armedAt: Date.now(),
        lockedOutTeamIds: lockedOut,
      });
      return {
        ...prev,
        buzzer: {
          status: 'armed',
          winnerTeamId: null,
          lockedOutTeamIds: lockedOut,
        },
      };
    });
  };

  const handleManualSelectWinner = (teamId: string) => {
    commitState((prev) => ({
      ...prev,
      buzzer: {
        ...prev.buzzer,
        status: 'locked',
        winnerTeamId: teamId,
      },
      timer: { ...prev.timer, isRunning: false },
    }));
    void broadcast('PLAY_SFX', { sfx: 'buzz', triggeredAt: Date.now() });
  };

  /**
   * Fungsi terpusat untuk mengubah skor tim + otomatis memutar SFX correct/wrong 1x.
   */
  const updateTeamScore = (
    teamId: string,
    delta: number,
    reason: string,
    extraUpdater?: (prev: GameState) => Partial<GameState>
  ) => {
    if (delta > 0) {
      void broadcast('PLAY_SFX', { sfx: 'correct', triggeredAt: Date.now() });
    } else if (delta < 0) {
      void broadcast('PLAY_SFX', { sfx: 'wrong', triggeredAt: Date.now() });
    }

    commitState((prev) => {
      const nextTeams =
        delta !== 0
          ? prev.teams.map((t) =>
              t.id === teamId ? { ...t, score: t.score + delta } : t
            )
          : prev.teams;

      const nextHistory =
        delta !== 0
          ? [
              ...prev.scoreHistory,
              {
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                teamId,
                delta,
                reason,
                timestamp: Date.now(),
              },
            ]
          : prev.scoreHistory;

      const extra = extraUpdater ? extraUpdater(prev) : {};

      return {
        ...prev,
        ...extra,
        teams: nextTeams,
        scoreHistory: nextHistory,
      };
    });
  };

  const handleAdjustScore = (teamId: string, delta: number, reason: string) => {
    updateTeamScore(teamId, delta, reason);
  };

  const handleJudgeBuzzerAnswer = (isCorrect: boolean) => {
    const winnerId = state.buzzer.winnerTeamId;
    if (!winnerId) return;

    const points = isCorrect
      ? state.jackpotValue ?? 100
      : state.jackpotValue
      ? -100
      : 0;

    if (!isCorrect && points === 0) {
      void broadcast('PLAY_SFX', { sfx: 'wrong', triggeredAt: Date.now() });
    }

    updateTeamScore(
      winnerId,
      points,
      isCorrect ? 'Jawaban Buzzer Benar' : 'Penalti Jackpot',
      (prev) => ({
        isAnswerRevealed: isCorrect ? true : prev.isAnswerRevealed,
        buzzer: {
          status: 'idle',
          winnerTeamId: null,
          lockedOutTeamIds: isCorrect
            ? prev.buzzer.lockedOutTeamIds
            : Array.from(new Set([...prev.buzzer.lockedOutTeamIds, winnerId])),
        },
      })
    );
  };

  const handleUndoScore = () => {
    commitState((prev) => {
      if (prev.scoreHistory.length === 0) return prev;
      const last = prev.scoreHistory[prev.scoreHistory.length - 1];
      return {
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === last.teamId ? { ...t, score: t.score - last.delta } : t
        ),
        scoreHistory: prev.scoreHistory.slice(0, -1),
      };
    });
  };

  const handleForceSync = () => {
    void broadcast('STATE_SYNC', { state: stateRef.current });
  };

  const handlePlaySfx = (sfx: SfxName) => {
    void broadcast('PLAY_SFX', { sfx, triggeredAt: Date.now() });
  };

  return (
    <main className="min-h-screen bg-[#0F172A] text-white font-host pb-10">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0F172A]/95 backdrop-blur border-b-4 border-[#0B0D17] px-4 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-arcade text-xs sm:text-sm text-[#FFD166]">
                HOST • GAMES PAT 29 KARAKTER LUHUR
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-extrabold border border-black ${
                  !isConfigured
                    ? 'bg-red-500 text-white'
                    : isConnected
                    ? 'bg-emerald-400 text-[#0B0D17]'
                    : 'bg-amber-300 text-[#0B0D17]'
                }`}
              >
                {!isConfigured ? (
                  <>
                    <WifiOff className="w-3 h-3" /> ENV SUPABASE KOSONG (Mode Lokal Saja)
                  </>
                ) : isConnected ? (
                  <>
                    <Wifi className="w-3 h-3" /> SUPABASE ONLINE
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3" /> MENYAMBUNGKAN SUPABASE...
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 truncate max-w-md">
              {state.sessionTitle} • PIN: <strong>{state.pin}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('setup')}
              className={`min-h-[48px] px-4 py-2 font-extrabold text-sm arcade-border rounded flex items-center gap-2 cursor-pointer ${
                activeTab === 'setup'
                  ? 'bg-[#FFD166] text-[#0B0D17]'
                  : 'bg-slate-800 text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Setup Pertandingan
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('live')}
              className={`min-h-[48px] px-4 py-2 font-extrabold text-sm arcade-border rounded flex items-center gap-2 cursor-pointer ${
                activeTab === 'live'
                  ? 'bg-[#38BDF8] text-[#0B0D17]'
                  : 'bg-slate-800 text-slate-200'
              }`}
            >
              <Radio className="w-4 h-4" />
              Kendali Live
            </button>
            <button
              type="button"
              onClick={onLock}
              title="Kunci Panel Operator"
              className="min-h-[48px] px-3 py-2 bg-red-600 text-white font-extrabold text-xs arcade-border rounded flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-4 h-4" strokeWidth={2.5} />
              Kunci Panel
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 pt-5">
        {!isHydrated ? (
          <div className="p-6 bg-slate-800 rounded-lg text-center text-sm font-semibold">
            Memuat state pertandingan...
          </div>
        ) : activeTab === 'setup' ? (
          <HostSetupTab
            state={state}
            questions={questions}
            onUpdateSessionMeta={handleUpdateSessionMeta}
            onAddTeam={handleAddTeam}
            onRemoveTeam={handleRemoveTeam}
            onRenameTeam={handleRenameTeam}
            onResetScoresOnly={handleResetScoresOnly}
            onGeneratePacks={handleGeneratePacks}
            onResetUsedQuestions={handleResetUsedQuestions}
          />
        ) : (
          <HostLiveTab
            state={state}
            questions={questions}
            currentQuestion={currentQuestion}
            onSetStageView={handleSetStageView}
            onClaimPack={handleClaimPack}
            onUnclaimPack={handleUnclaimPack}
            onOpenPack={handleOpenPack}
            onNavigatePackQuestion={handleNavigatePackQuestion}
            onDrawQuickQuestion={handleDrawQuickQuestion}
            onShowQuestionOnStage={handleShowQuestionOnStage}
            onToggleShowLetter={handleToggleShowLetter}
            onRevealAnswer={handleRevealAnswer}
            onTimerControl={handleTimerControl}
            onTriggerJackpotSpin={handleTriggerJackpotSpin}
            onClearJackpot={handleClearJackpot}
            onArmBuzzer={handleArmBuzzer}
            onManualSelectWinner={handleManualSelectWinner}
            onJudgeBuzzerAnswer={handleJudgeBuzzerAnswer}
            onSelectActiveTeam={(teamId) =>
              commitState((prev) => ({ ...prev, activeTeamId: teamId }))
            }
            onAdjustScore={handleAdjustScore}
            onUndoScore={handleUndoScore}
            onForceSync={handleForceSync}
            onPlaySfx={handlePlaySfx}
            onToggleBgm={() =>
              commitState((prev) => ({
                ...prev,
                bgmEnabled: !prev.bgmEnabled,
              }))
            }
          />
        )}
      </div>
    </main>
  );
}
