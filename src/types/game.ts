export type QuestionMode = 'pg_text' | 'pg_image' | 'tebak_gaya' | 'sebut_kata';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export type QuestionOptionKey = 'A' | 'B' | 'C';

export interface Question {
  id: string;
  mode: QuestionMode;
  pillar?: string;
  character?: string;
  difficulty?: QuestionDifficulty;
  prompt: string;
  options?: Record<QuestionOptionKey, string>;
  correctOption?: QuestionOptionKey;
  imageUrl?: string;
  hideOnStage: boolean;
  secretWord?: string;
  clue?: string;
  activeLetter?: string;
  exampleAnswers?: string[];
  answer?: string;
  note?: string;
  timerSeconds: number;
}

export type TeamColorKey =
  | 'red'
  | 'yellow'
  | 'blue'
  | 'green'
  | 'purple'
  | 'orange';

export interface TeamColorPalette {
  key: TeamColorKey;
  label: string;
  bg: string;
  border: string;
  shadow: string;
  text: string;
  glow: string;
}

export interface Team {
  id: string;
  name: string;
  colorKey: TeamColorKey;
  score: number;
  avatarIndex: number;
}

export type StageViewMode =
  | 'standby'
  | 'pack_select'
  | 'question'
  | 'host_only'
  | 'jackpot'
  | 'podium';

export interface QuestionPack {
  id: string;
  label: string;
  questionIds: string[];
  claimedByTeamId: string | null;
}

export type BuzzerStatus = 'idle' | 'armed' | 'locked';

export interface BuzzerState {
  status: BuzzerStatus;
  winnerTeamId: string | null;
  lockedOutTeamIds: string[];
}

export interface TimerState {
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  updatedAt?: number;
}

export interface ScoreHistoryEntry {
  id: string;
  teamId: string;
  delta: number;
  reason: string;
  timestamp: number;
}

export type SfxName =
  | 'buzz'
  | 'correct'
  | 'wrong'
  | 'drumroll'
  | 'tick'
  | 'fanfare'
  | 'applause';

export interface GameState {
  sessionTitle: string;
  pin: string;
  teams: Team[];
  activeTeamId: string | null;
  stageViewMode: StageViewMode;
  packs: QuestionPack[];
  activePackId: string | null;
  activePackQuestionIndex: number;
  currentQuestionId: string | null;
  currentQuestionIndex: number;
  usedQuestionIds: string[];
  isAnswerRevealed: boolean;
  showActiveLetterOnStage: boolean;
  bgmEnabled: boolean;
  jackpotValue: number | null;
  buzzer: BuzzerState;
  timer: TimerState;
  scoreHistory: ScoreHistoryEntry[];
  updatedAt: number;
}

export interface StateSyncPayload {
  state: GameState;
}

export interface RequestSyncPayload {
  requester: 'stage' | 'buzzer';
  requestedAt: number;
}

export interface BuzzerArmPayload {
  armedAt: number;
  lockedOutTeamIds: string[];
}

export interface BuzzerPressPayload {
  teamId: string;
  clientTimestamp: number;
}

export interface TriggerJackpotSpinPayload {
  targetPoints: 300 | 400 | 500;
  triggeredAt: number;
}

export interface PlaySfxPayload {
  sfx: SfxName;
  triggeredAt: number;
}

export interface BroadcastEventMap {
  STATE_SYNC: StateSyncPayload;
  REQUEST_SYNC: RequestSyncPayload;
  BUZZER_ARM: BuzzerArmPayload;
  BUZZER_PRESS: BuzzerPressPayload;
  TRIGGER_JACKPOT_SPIN: TriggerJackpotSpinPayload;
  PLAY_SFX: PlaySfxPayload;
}

export type BroadcastEventName = keyof BroadcastEventMap;
