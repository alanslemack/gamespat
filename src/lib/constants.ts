import { GameState, Team, TeamColorKey, TeamColorPalette } from '@/types/game';

export const REALTIME_CHANNEL_NAME = 'lcc-arisan-room';
export const LOCAL_BROADCAST_CHANNEL_NAME = 'lcc-arisan-local';
export const HOST_STORAGE_KEY = 'lcc-arisan-game-state-v1';
export const BUZZER_SESSION_KEY = 'lcc-arisan-buzzer-session-v1';
export const DEFAULT_PIN = '2027';
export const MIN_TEAMS = 2;
export const MAX_TEAMS = 6;

export const TEAM_COLOR_PALETTES: Record<TeamColorKey, TeamColorPalette> = {
  red: {
    key: 'red',
    label: 'Merah',
    bg: '#FF4D6D',
    border: '#9F1239',
    shadow: '#9F1239',
    text: '#FFFFFF',
    glow: 'rgba(255, 77, 109, 0.55)',
  },
  yellow: {
    key: 'yellow',
    label: 'Kuning',
    bg: '#FFD166',
    border: '#B45309',
    shadow: '#B45309',
    text: '#0B0D17',
    glow: 'rgba(255, 209, 102, 0.55)',
  },
  blue: {
    key: 'blue',
    label: 'Biru',
    bg: '#38BDF8',
    border: '#0369A1',
    shadow: '#0369A1',
    text: '#0B0D17',
    glow: 'rgba(56, 189, 248, 0.55)',
  },
  green: {
    key: 'green',
    label: 'Hijau',
    bg: '#34D399',
    border: '#047857',
    shadow: '#047857',
    text: '#0B0D17',
    glow: 'rgba(52, 211, 153, 0.55)',
  },
  purple: {
    key: 'purple',
    label: 'Ungu',
    bg: '#A855F7',
    border: '#6B21A8',
    shadow: '#6B21A8',
    text: '#FFFFFF',
    glow: 'rgba(168, 85, 247, 0.55)',
  },
  orange: {
    key: 'orange',
    label: 'Oranye',
    bg: '#FB923C',
    border: '#C2410C',
    shadow: '#C2410C',
    text: '#0B0D17',
    glow: 'rgba(251, 146, 60, 0.55)',
  },
};

export const TEAM_COLOR_ORDER: TeamColorKey[] = [
  'red',
  'yellow',
  'blue',
  'green',
  'purple',
  'orange',
];

export function createDefaultTeams(): Team[] {
  return [
    {
      id: 'team-1',
      name: 'Tim Merah',
      colorKey: 'red',
      score: 0,
      avatarIndex: 0,
    },
    {
      id: 'team-2',
      name: 'Tim Kuning',
      colorKey: 'yellow',
      score: 0,
      avatarIndex: 1,
    },
    {
      id: 'team-3',
      name: 'Tim Biru',
      colorKey: 'blue',
      score: 0,
      avatarIndex: 2,
    },
  ];
}

export function createDefaultGameState(): GameState {
  const defaultTeams = createDefaultTeams();

  return {
    sessionTitle: 'BABAK 1 • GAMES PAT 29 KARAKTER LUHUR',
    pin: DEFAULT_PIN,
    teams: defaultTeams,
    activeTeamId: defaultTeams[0]?.id ?? null,
    stageViewMode: 'standby',
    packs: [],
    activePackId: null,
    activePackQuestionIndex: 0,
    currentQuestionId: null,
    currentQuestionIndex: 0,
    usedQuestionIds: [],
    isAnswerRevealed: false,
    showActiveLetterOnStage: false,
    bgmEnabled: true,
    jackpotValue: null,
    buzzer: {
      status: 'idle',
      winnerTeamId: null,
      lockedOutTeamIds: [],
    },
    timer: {
      remainingSeconds: 20,
      totalSeconds: 20,
      isRunning: false,
      updatedAt: Date.now(),
    },
    scoreHistory: [],
    updatedAt: Date.now(),
  };
}
