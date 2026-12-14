/** Seat colours in turn order: South, East, North, West (counter-clockwise, same as movement). */
export type Color = 'red' | 'green' | 'yellow' | 'blue';
export const COLORS: Color[] = ['red', 'green', 'yellow', 'blue'];

export type DiceKind = 'pasa' | 'cowrie';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Ruleset = 'classic' | 'quick';
export type GameMode = 'classic' | 'quick' | 'vsComputer' | 'local' | 'team' | 'challenge' | 'tournament';

export interface Rules {
  ruleset: Ruleset;
  dice: DiceKind;
  piecesPerColor: number;
  /** Pieces begin on the first square instead of waiting in the centre for an entry throw. */
  startOnBoard: boolean;
  /** A player must capture at least once before any piece may enter the home stretch. */
  requireCaptureToFinish: boolean;
  /** Capturing earns another throw. */
  captureBonus: boolean;
  /** Most consecutive extra throws in one turn. */
  maxBonusThrows: number;
}

export interface PlayerConfig {
  name: string;
  kind: 'human' | 'bot';
  difficulty: Difficulty;
  colors: Color[];
  team: number;
}

export interface GameConfig {
  mode: GameMode;
  rules: Rules;
  players: PlayerConfig[];
  challengeId?: string;
  /** Tournament round this game decides (0 = quarter-final). */
  tournamentRound?: number;
}

export interface Throw {
  /** Values usable as moves (three for pasa, one for cowries). */
  values: number[];
  /** Raw faces for display: pasa die faces, or for cowries one boolean per shell (true = mouth up). */
  faces: number[] | boolean[];
  /** The throw itself grants another throw. */
  bonus: boolean;
}

export interface Capture {
  color: Color;
  piece: number;
  from: number;
}

export interface Move {
  color: Color;
  piece: number;
  dieIndex: number;
  value: number;
  from: number;
  to: number;
  captures: Capture[];
}

export interface PlayerStats {
  captures: number;
  lost: number;
  turns: number;
}

export type GameEvent =
  | { type: 'throw'; bonus: boolean }
  | { type: 'noMoves' }
  | { type: 'move'; move: Move }
  | { type: 'win'; team: number };

export interface GameState {
  config: GameConfig;
  /** Progress per piece: -1 = waiting in centre, 0..HOME-1 = on its path, HOME = finished. */
  pieces: Partial<Record<Color, number[]>>;
  current: number;
  phase: 'roll' | 'move' | 'over';
  lastThrow: Throw | null;
  used: boolean[];
  bonusCount: number;
  pendingBonus: boolean;
  hasCaptured: boolean[];
  stats: PlayerStats[];
  winnerTeam: number | null;
  /** Set once the result has been counted in statistics and rewards. */
  recorded?: boolean;
  /** Increments on every state change that the UI should react to. */
  seq: number;
  events: GameEvent[];
}
