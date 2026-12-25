'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Star, Lock, Zap, Hourglass, Ban } from 'lucide-react';
import { TEAM_COLOR_PALETTES } from '@/lib/constants';
import type { BuzzerState, Team } from '@/types/game';

interface BuzzerButtonProps {
  team: Team;
  teams: Team[];
  buzzer: BuzzerState;
  onPress: () => void;
}

export function BuzzerButton({
  team,
  teams,
  buzzer,
  onPress,
}: BuzzerButtonProps) {
  const [localPressed, setLocalPressed] = useState(false);
  const vibratedForLockRef = useRef(false);

  const palette = TEAM_COLOR_PALETTES[team.colorKey];
  const isLockedOut = buzzer.lockedOutTeamIds.includes(team.id);
  const isWinner =
    buzzer.status === 'locked' && buzzer.winnerTeamId === team.id;
  const isLost =
    buzzer.status === 'locked' &&
    buzzer.winnerTeamId !== null &&
    buzzer.winnerTeamId !== team.id;
  const isArmed = buzzer.status === 'armed' && !isLockedOut && !localPressed;

  const winnerTeam = teams.find((t) => t.id === buzzer.winnerTeamId);

  // Reset anti double-tap saat buzzer kembali armed atau idle
  useEffect(() => {
    if (buzzer.status === 'armed') {
      setLocalPressed(false);
      vibratedForLockRef.current = false;
    } else if (buzzer.status === 'idle') {
      setLocalPressed(false);
      vibratedForLockRef.current = false;
    }
  }, [buzzer.status]);

  // Getar HP saat tim ini menjadi pemenang tercepat
  useEffect(() => {
    if (isWinner && !vibratedForLockRef.current) {
      vibratedForLockRef.current = true;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([120, 60, 120]);
        } catch {
          // Ignore vibrate errors on unsupported browsers
        }
      }
    }
  }, [isWinner]);

  const handlePress = () => {
    if (!isArmed || localPressed) return;
    setLocalPressed(true);
    onPress();
  };

  // Tentukan gaya 5 visual state
  let bg = '#475569';
  let textColor = '#FFFFFF';
  let title = 'TUNGGU ABA-ABA HOST...';
  let subtitle = 'Buzzer belum dibuka';
  let icon = <Hourglass className="w-16 h-16 sm:w-20 sm:h-20" strokeWidth={2.5} />;
  let extraClass = 'opacity-90 cursor-not-allowed';

  if (isLockedOut) {
    bg = '#1E293B';
    textColor = '#CBD5E1';
    title = 'TERKUNCI';
    subtitle = 'TUNGGU SOAL BERIKUTNYA';
    icon = <Ban className="w-16 h-16 sm:w-20 sm:h-20 text-red-400" strokeWidth={2.5} />;
    extraClass = 'cursor-not-allowed';
  } else if (isWinner) {
    bg = '#FACC15';
    textColor = '#0B0D17';
    title = 'KAMU TERCEPAT!';
    subtitle = 'JAWAB LISAN SEKARANG!';
    icon = <Star className="w-20 h-20 sm:w-24 sm:h-24 fill-current" strokeWidth={2.5} />;
    extraClass = 'ring-8 ring-white cursor-default';
  } else if (isLost) {
    bg = '#7F1D1D';
    textColor = '#FECACA';
    title = 'KALAH CEPAT';
    subtitle = `TERKUNCI OLEH ${winnerTeam?.name?.toUpperCase() ?? 'TIM LAIN'}`;
    icon = <Lock className="w-16 h-16 sm:w-20 sm:h-20" strokeWidth={2.5} />;
    extraClass = 'cursor-not-allowed';
  } else if (isArmed) {
    bg = palette.bg;
    textColor = palette.text;
    title = 'TEKAN SEKARANG!';
    subtitle = 'Ketuk secepatnya untuk menjawab';
    icon = <Zap className="w-20 h-20 sm:w-24 sm:h-24 fill-current" strokeWidth={2.5} />;
    extraClass =
      'animate-pulse cursor-pointer active:translate-y-[8px] active:border-b-4';
  } else if (localPressed) {
    bg = '#334155';
    textColor = '#FFFFFF';
    title = 'MENGIRIM SINYAL...';
    subtitle = 'Menunggu konfirmasi Host';
    icon = <Zap className="w-16 h-16" strokeWidth={2.5} />;
    extraClass = 'cursor-wait';
  }

  return (
    <button
      type="button"
      onClick={handlePress}
      disabled={!isArmed}
      style={{
        backgroundColor: bg,
        color: textColor,
      }}
      className={`w-full min-h-[70vh] rounded-2xl border-4 border-[#0B0D17] border-b-[12px] shadow-[6px_6px_0px_#0B0D17] flex flex-col items-center justify-center gap-5 p-6 text-center select-none transition-transform ${extraClass}`}
    >
      {icon}
      <span className="font-arcade text-xl sm:text-3xl leading-relaxed">
        {title}
      </span>
      <span className="font-host text-sm sm:text-base font-extrabold tracking-wide uppercase opacity-90">
        {subtitle}
      </span>
    </button>
  );
}
