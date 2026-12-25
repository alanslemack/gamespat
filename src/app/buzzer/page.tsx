'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LogOut, Wifi, WifiOff } from 'lucide-react';
import {
  BUZZER_SESSION_KEY,
  createDefaultGameState,
  TEAM_COLOR_PALETTES,
} from '@/lib/constants';
import { useGameRealtime } from '@/lib/realtime';
import { BuzzerJoinForm } from '@/components/buzzer/BuzzerJoinForm';
import { BuzzerButton } from '@/components/buzzer/BuzzerButton';
import { SpaceBackdrop } from '@/components/stage/PixelDecorations';
import type { GameState } from '@/types/game';

export default function BuzzerPage() {
  const [gameState, setGameState] = useState<GameState>(() =>
    createDefaultGameState()
  );
  const [joinedTeamId, setJoinedTeamId] = useState<string | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  // Restore joined team from sessionStorage on refresh
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.sessionStorage.getItem(BUZZER_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { teamId?: string };
        if (parsed.teamId) {
          setJoinedTeamId(parsed.teamId);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const { isConnected, isLocalReady, broadcast } = useGameRealtime({
    STATE_SYNC: ({ state }) => {
      setGameState(state);
    },
    BUZZER_ARM: ({ lockedOutTeamIds }) => {
      setGameState((prev) => ({
        ...prev,
        buzzer: {
          status: 'armed',
          winnerTeamId: null,
          lockedOutTeamIds,
        },
      }));
    },
  });

  const requestSync = useCallback(() => {
    void broadcast('REQUEST_SYNC', {
      requester: 'buzzer',
      requestedAt: Date.now(),
    });
  }, [broadcast]);

  // Minta sync saat pertama kali terkoneksi (Supabase atau lokal)
  useEffect(() => {
    if (isConnected || isLocalReady) {
      requestSync();
    }
  }, [isConnected, isLocalReady, requestSync]);

  // Screen Wake Lock API agar layar HP tidak mati otomatis
  useEffect(() => {
    if (!joinedTeamId || typeof navigator === 'undefined') return;
    if (!('wakeLock' in navigator)) return;

    let cancelled = false;

    const acquireWakeLock = async () => {
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (!cancelled) {
          wakeLockRef.current = sentinel;
        } else {
          await sentinel.release();
        }
      } catch {
        // Ignore wakeLock permission/battery saver errors
      }
    };

    void acquireWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLockRef.current) {
        void wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    };
  }, [joinedTeamId]);

  const handleJoinTeam = (teamId: string) => {
    setJoinedTeamId(teamId);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(
          BUZZER_SESSION_KEY,
          JSON.stringify({ teamId })
        );
      } catch {
        // Ignore
      }
    }
  };

  const handleLeaveTeam = () => {
    setJoinedTeamId(null);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(BUZZER_SESSION_KEY);
      } catch {
        // Ignore
      }
    }
  };

  const handlePressBuzzer = () => {
    if (!joinedTeamId) return;
    void broadcast('BUZZER_PRESS', {
      teamId: joinedTeamId,
      clientTimestamp: Date.now(),
    });
  };

  const activeTeam =
    gameState.teams.find((t) => t.id === joinedTeamId) ?? null;

  return (
    <main className="relative min-h-screen overflow-hidden bg-space-checkerboard flex flex-col items-center justify-center p-4">
      <SpaceBackdrop />
      <div className="relative z-10 w-full flex flex-col items-center justify-center">
      {!activeTeam ? (
        <BuzzerJoinForm
          expectedPin={gameState.pin}
          teams={gameState.teams}
          isConnected={isConnected}
          onRequestSync={requestSync}
          onJoinTeam={handleJoinTeam}
        />
      ) : (
        <div className="w-full max-w-lg flex flex-col gap-4">
          {/* Header Info Tim */}
          <header className="bg-white arcade-border arcade-shadow px-4 py-3 rounded-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-5 h-5 rounded border-2 border-[#0B0D17] shrink-0"
                style={{
                  backgroundColor:
                    TEAM_COLOR_PALETTES[activeTeam.colorKey].bg,
                }}
              />
              <div className="min-w-0">
                <div className="font-host font-extrabold text-sm text-[#0B0D17] truncate">
                  {activeTeam.name}
                </div>
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600">
                  {isConnected ? (
                    <>
                      <Wifi className="w-3 h-3 text-emerald-600" /> Live
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3 h-3 text-amber-600" /> Connecting
                    </>
                  )}
                  <span className="mx-1">•</span>
                  <span>Skor: {activeTeam.score}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLeaveTeam}
              title="Ganti Tim"
              className="min-h-[40px] px-3 bg-slate-100 text-[#0B0D17] font-host font-bold text-xs arcade-border rounded flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Ganti
            </button>
          </header>

          {/* Tombol Buzzer Raksasa */}
          <BuzzerButton
            team={activeTeam}
            teams={gameState.teams}
            buzzer={gameState.buzzer}
            onPress={handlePressBuzzer}
          />
        </div>
      )}
      </div>
    </main>
  );
}
