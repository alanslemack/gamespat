'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX, Wifi, WifiOff, Music, Sparkles } from 'lucide-react';
import rawQuestions from '@/data/questions.json';
import { createDefaultGameState } from '@/lib/constants';
import {
  playBgm,
  playSfx,
  setAudioMuted,
  setBgmMuted,
  setBgmVolume,
  stopBgm,
  unlockAudio,
} from '@/lib/audio';
import { useGameRealtime } from '@/lib/realtime';
import { SpaceBackdrop } from '@/components/stage/PixelDecorations';
import { StageScoreboard } from '@/components/stage/StageScoreboard';
import { StageStandby } from '@/components/stage/StageStandby';
import { StagePackSelect } from '@/components/stage/StagePackSelect';
import { StageQuestion } from '@/components/stage/StageQuestion';
import { StageHostOnly } from '@/components/stage/StageHostOnly';
import { StageJackpot } from '@/components/stage/StageJackpot';
import { StageBuzzerOverlay } from '@/components/stage/StageBuzzerOverlay';
import { StagePodium } from '@/components/stage/StagePodium';
import type { GameState, Question, TriggerJackpotSpinPayload } from '@/types/game';

const questions = rawQuestions as Question[];

export default function StagePage() {
  const [gameState, setGameState] = useState<GameState>(() =>
    createDefaultGameState()
  );
  const [isAudioUnlocked, setIsAudioUnlocked] = useState(false);
  const [isSfxMuted, setIsSfxMuted] = useState(false);
  const [isBgmMutedState, setIsBgmMutedState] = useState(false);
  const [bgmVolPct, setBgmVolPct] = useState(25);
  const [spinPayload, setSpinPayload] =
    useState<TriggerJackpotSpinPayload | null>(null);

  const prevBuzzerStatusRef = useRef<GameState['buzzer']['status']>('idle');
  const hasReceivedSyncRef = useRef(false);

  // Preload seluruh gambar soal lokal saat /stage dibuka
  useEffect(() => {
    if (typeof window === 'undefined') return;
    for (const q of questions) {
      if (q.mode === 'pg_image' && q.imageUrl) {
        const img = new window.Image();
        img.src = q.imageUrl;
      }
    }
  }, []);

  // Bersihkan BGM saat halaman unmount
  useEffect(() => {
    return () => {
      stopBgm();
    };
  }, []);

  const { isConnected, isConfigured, isLocalReady, broadcast } =
    useGameRealtime({
      STATE_SYNC: ({ state }) => {
        hasReceivedSyncRef.current = true;
        if (
          prevBuzzerStatusRef.current !== 'locked' &&
          state.buzzer.status === 'locked'
        ) {
          void playSfx('buzz');
        }
        prevBuzzerStatusRef.current = state.buzzer.status;
        setGameState(state);
      },
      BUZZER_ARM: ({ lockedOutTeamIds }) => {
        prevBuzzerStatusRef.current = 'armed';
        setGameState((prev) => ({
          ...prev,
          buzzer: {
            status: 'armed',
            winnerTeamId: null,
            lockedOutTeamIds,
          },
        }));
      },
      TRIGGER_JACKPOT_SPIN: (payload) => {
        setSpinPayload(payload);
        void playSfx('drumroll');
      },
      PLAY_SFX: ({ sfx }) => {
        void playSfx(sfx);
      },
    });

  const requestSync = useCallback(() => {
    void broadcast('REQUEST_SYNC', {
      requester: 'stage',
      requestedAt: Date.now(),
    });
  }, [broadcast]);

  useEffect(() => {
    if (!isConnected && !isLocalReady) return;

    requestSync();

    const retryTimer = window.setTimeout(() => {
      if (!hasReceivedSyncRef.current) {
        requestSync();
      }
    }, 1000);

    return () => window.clearTimeout(retryTimer);
  }, [isConnected, isLocalReady, requestSync]);

  // Otomatisasi BGM berdasarkan stateviewMode, buzzer, & toggle Host
  useEffect(() => {
    if (!isAudioUnlocked || !gameState.bgmEnabled) {
      void playBgm('none');
      return;
    }

    const mode = gameState.stageViewMode;
    if (mode === 'standby' || mode === 'pack_select') {
      void playBgm('standby');
    } else if (mode === 'question' || mode === 'host_only') {
      if (gameState.buzzer.status === 'locked') {
        void playBgm('none');
      } else {
        void playBgm('question');
      }
    } else {
      // 'jackpot' atau 'podium'
      void playBgm('none');
    }
  }, [
    isAudioUnlocked,
    gameState.bgmEnabled,
    gameState.stageViewMode,
    gameState.buzzer.status,
  ]);

  // Timer lokal 1 detik
  useEffect(() => {
    if (!gameState.timer.isRunning) return;

    const interval = window.setInterval(() => {
      setGameState((prev) => {
        if (!prev.timer.isRunning) return prev;
        const nextRemaining = Math.max(0, prev.timer.remainingSeconds - 1);
        if (nextRemaining > 0 && nextRemaining <= 5) {
          void playSfx('tick');
        } else if (prev.timer.remainingSeconds > 0 && nextRemaining === 0) {
          void playSfx('wrong');
        }
        return {
          ...prev,
          timer: {
            ...prev.timer,
            remainingSeconds: nextRemaining,
            isRunning: nextRemaining > 0,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [gameState.timer.isRunning]);

  const handleUnlockAudio = () => {
    unlockAudio();
    setIsAudioUnlocked(true);
  };

  const handleTestApplause = () => {
    unlockAudio();
    setIsAudioUnlocked(true);
    void playSfx('applause');
  };

  const handleToggleSfxMute = () => {
    const nextMuted = !isSfxMuted;
    setIsSfxMuted(nextMuted);
    setAudioMuted(nextMuted);
  };

  const handleToggleBgmMute = () => {
    const nextMuted = !isBgmMutedState;
    setIsBgmMutedState(nextMuted);
    setBgmMuted(nextMuted);
  };

  const handleBgmVolumeChange = (pct: number) => {
    setBgmVolPct(pct);
    setBgmVolume(pct / 100);
  };

  const currentQuestion = useMemo(() => {
    if (gameState.currentQuestionId) {
      return (
        questions.find((q) => q.id === gameState.currentQuestionId) ??
        questions[gameState.currentQuestionIndex] ??
        null
      );
    }
    return questions[gameState.currentQuestionIndex] ?? null;
  }, [gameState.currentQuestionId, gameState.currentQuestionIndex]);

  const questionNumber = useMemo(() => {
    if (gameState.activePackId) {
      return gameState.activePackQuestionIndex + 1;
    }
    return gameState.currentQuestionIndex + 1;
  }, [
    gameState.activePackId,
    gameState.activePackQuestionIndex,
    gameState.currentQuestionIndex,
  ]);

  return (
    <main className="relative h-screen w-screen overflow-hidden flex flex-col bg-space-checkerboard select-none">
      <SpaceBackdrop />

      {/* Header Papan Skor Dinamis (2-6 Tim) */}
      <StageScoreboard
        teams={gameState.teams}
        activeTeamId={gameState.activeTeamId}
      />

      {/* Area Konten Utama Dinamis */}
      <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
        {gameState.stageViewMode === 'pack_select' ? (
          <StagePackSelect
            packs={gameState.packs}
            teams={gameState.teams}
            activeTeamId={gameState.activeTeamId}
          />
        ) : gameState.stageViewMode === 'question' && currentQuestion ? (
          <StageQuestion
            question={currentQuestion}
            questionNumber={questionNumber}
            timer={gameState.timer}
            isAnswerRevealed={gameState.isAnswerRevealed}
            jackpotValue={gameState.jackpotValue}
          />
        ) : gameState.stageViewMode === 'host_only' && currentQuestion ? (
          <StageHostOnly
            question={currentQuestion}
            timer={gameState.timer}
            isAnswerRevealed={gameState.isAnswerRevealed}
            showActiveLetterOnStage={gameState.showActiveLetterOnStage}
          />
        ) : gameState.stageViewMode === 'jackpot' ? (
          <StageJackpot
            jackpotValue={gameState.jackpotValue}
            spinPayload={spinPayload}
            buzzer={gameState.buzzer}
          />
        ) : gameState.stageViewMode === 'podium' ? (
          <StagePodium teams={gameState.teams} />
        ) : (
          <StageStandby
            sessionTitle={gameState.sessionTitle}
            isAudioUnlocked={isAudioUnlocked}
            onUnlockAudio={handleUnlockAudio}
          />
        )}
      </div>

      {/* Overlay Global Buzzer Terkunci */}
      <StageBuzzerOverlay buzzer={gameState.buzzer} teams={gameState.teams} />

      {/* Kontrol Mini Audio & Koneksi di Sudut Kanan Bawah */}
      <div className="fixed bottom-3 right-3 z-40 flex flex-wrap items-center justify-end gap-2">
        <div
          className={`px-2.5 py-1.5 rounded-lg border-2 border-[#0B0D17] font-host text-[11px] font-extrabold flex items-center gap-1.5 ${
            !isConfigured
              ? 'bg-red-500 text-white'
              : isConnected
              ? 'bg-emerald-400 text-[#0B0D17]'
              : 'bg-amber-300 text-[#0B0D17]'
          }`}
        >
          {!isConfigured ? (
            <>
              <WifiOff className="w-3.5 h-3.5" /> ENV SUPABASE KOSONG (Mode Lokal)
            </>
          ) : isConnected ? (
            <>
              <Wifi className="w-3.5 h-3.5" /> SUPABASE ONLINE
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5" /> MENYAMBUNGKAN...
            </>
          )}
        </div>

        {/* Tes Applause */}
        <button
          type="button"
          onClick={handleTestApplause}
          title="Tes Applause"
          className="h-10 px-3 bg-[#FFD166] text-[#0B0D17] arcade-border arcade-shadow rounded-lg flex items-center gap-1.5 font-host font-extrabold text-xs cursor-pointer active:translate-y-[2px]"
        >
          <Sparkles className="w-4 h-4" strokeWidth={2.5} />
          Tes Applause
        </button>

        {/* Kontrol BGM + Slider Volume */}
        <div className="h-10 px-2.5 bg-white text-[#0B0D17] arcade-border arcade-shadow rounded-lg flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleBgmMute}
            title={isBgmMutedState ? 'Unmute BGM' : 'Mute BGM'}
            className={`flex items-center gap-1 font-host font-extrabold text-xs cursor-pointer ${
              isBgmMutedState ? 'text-red-600' : 'text-[#3140A3]'
            }`}
          >
            <Music className="w-4 h-4" strokeWidth={2.5} />
            <span>{isBgmMutedState ? 'BGM Off' : 'BGM'}</span>
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={bgmVolPct}
            onChange={(e) => handleBgmVolumeChange(Number(e.target.value))}
            title={`Volume BGM: ${bgmVolPct}%`}
            className="w-16 accent-[#3140A3] cursor-pointer"
          />
        </div>

        {/* Mute SFX */}
        <button
          type="button"
          onClick={handleToggleSfxMute}
          title={isSfxMuted ? 'Unmute SFX' : 'Mute SFX'}
          className="h-10 px-2.5 bg-white text-[#0B0D17] arcade-border arcade-shadow rounded-lg flex items-center gap-1 font-host font-extrabold text-xs cursor-pointer"
        >
          {isSfxMuted ? (
            <VolumeX className="w-4 h-4 text-red-600" strokeWidth={2.5} />
          ) : (
            <Volume2 className="w-4 h-4 text-emerald-700" strokeWidth={2.5} />
          )}
          <span>SFX</span>
        </button>
      </div>
    </main>
  );
}
