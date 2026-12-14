import { cellKey, HOME, isSafeCell, isShared, LAP, LOOP_END, PATHS } from './board';
import { ENTRY_VALUES, Rng, throwDice } from './dice';
import {
  Capture,
  Color,
  DiceKind,
  Difficulty,
  GameConfig,
  GameMode,
  GameState,
  Move,
  PlayerConfig,
  Rules,
  Ruleset,
  Throw,
} from './types';

export function makeRules(ruleset: Ruleset, dice: DiceKind): Rules {
  if (ruleset === 'quick') {
    return {
      ruleset,
      dice,
      piecesPerColor: 2,
      startOnBoard: true,
      requireCaptureToFinish: false,
      captureBonus: true,
      maxBonusThrows: 2,
    };
  }
  return {
    ruleset,
    dice,
    piecesPerColor: 4,
    startOnBoard: false,
    requireCaptureToFinish: true,
    captureBonus: true,
    maxBonusThrows: 3,
  };
}

export interface SeatSetup {
  name: string;
  kind: 'human' | 'bot';
  difficulty: Difficulty;
}

/**
 * Assign colours and teams to seats.
 * - 2 players, twoColor: each controls two opposite colours (traditional).
 * - 2 players, simple: opposite colours, one each.
 * - 4 players with teams: partners sit opposite each other.
 */
export function buildPlayers(
  seats: SeatSetup[],
  opts: { teams?: boolean; twoColor?: boolean } = {},
): PlayerConfig[] {
  const n = seats.length;
  let colors: Color[][];
  let teams: number[];
  if (n === 2) {
    colors = opts.twoColor
      ? [
          ['red', 'yellow'],
          ['green', 'blue'],
        ]
      : [['red'], ['yellow']];
    teams = [0, 1];
  } else if (n === 3) {
    colors = [['red'], ['green'], ['yellow']];
    teams = [0, 1, 2];
  } else {
    colors = [['red'], ['green'], ['yellow'], ['blue']];
    teams = opts.teams ? [0, 1, 0, 1] : [0, 1, 2, 3];
  }
  return seats.map((s, i) => ({ ...s, colors: colors[i], team: teams[i] }));
}

export function makeConfig(
  mode: GameMode,
  rules: Rules,
  players: PlayerConfig[],
  challengeId?: string,
): GameConfig {
  return { mode, rules, players, challengeId };
}

export function createGame(
  config: GameConfig,
  initial: Partial<Record<Color, number[]>> = {},
): GameState {
  const start = config.rules.startOnBoard ? 0 : -1;
  const pieces: Partial<Record<Color, number[]>> = {};
  for (const p of config.players)
    for (const c of p.colors)
      pieces[c] = initial[c]
        ? [...initial[c]!]
        : Array.from({ length: config.rules.piecesPerColor }, () => start);
  const n = config.players.length;
  return {
    config,
    pieces,
    current: 0,
    phase: 'roll',
    lastThrow: null,
    used: [],
    bonusCount: 0,
    pendingBonus: false,
    hasCaptured: new Array(n).fill(false),
    stats: Array.from({ length: n }, () => ({ captures: 0, lost: 0, turns: 0 })),
    winnerTeam: null,
    seq: 0,
    events: [],
  };
}

export const currentPlayer = (s: GameState) => s.config.players[s.current];

function ownerOf(s: GameState, color: Color) {
  return s.config.players.findIndex((p) => p.colors.includes(color));
}

/** Opponent pieces sent back if `color` lands on path index `to`. */
function capturesAt(s: GameState, color: Color, to: number): Capture[] {
  if (!isShared(to)) return [];
  const cell = PATHS[color][to];
  if (isSafeCell(cell)) return [];
  const key = cellKey(cell);
  const myTeam = s.config.players[ownerOf(s, color)].team;
  const out: Capture[] = [];
  for (const p of s.config.players) {
    if (p.team === myTeam) continue;
    for (const c of p.colors)
      s.pieces[c]!.forEach((idx, piece) => {
        if (isShared(idx) && cellKey(PATHS[c][idx]) === key) out.push({ color: c, piece, from: idx });
      });
  }
  return out;
}

export function targetFor(s: GameState, from: number, value: number): number | null {
  const { rules } = s.config;
  if (from >= HOME) return null;
  let to: number;
  if (from < 0) {
    if (!ENTRY_VALUES[rules.dice].includes(value)) return null;
    to = 0;
  } else {
    to = from + value;
    // Without a capture the home path stays closed: the piece goes round the loop again.
    if (rules.requireCaptureToFinish && !s.hasCaptured[s.current] && from <= LOOP_END && to > LOOP_END) {
      to -= LAP;
    }
  }
  // Cowries never show a 1, so with them any throw that reaches home finishes; pasa needs it exact.
  if (to > HOME) {
    if (rules.dice !== 'cowrie') return null;
    to = HOME;
  }
  return to;
}

export function legalMoves(s: GameState): Move[] {
  if (s.phase !== 'move' || !s.lastThrow) return [];
  const player = currentPlayer(s);
  const moves: Move[] = [];
  s.lastThrow.values.forEach((value, dieIndex) => {
    if (s.used[dieIndex]) return;
    for (const color of player.colors)
      s.pieces[color]!.forEach((from, piece) => {
        const to = targetFor(s, from, value);
        if (to === null) return;
        moves.push({ color, piece, dieIndex, value, from, to, captures: capturesAt(s, color, to) });
      });
  });
  return moves;
}

function teamDone(s: GameState, team: number) {
  return s.config.players
    .filter((p) => p.team === team)
    .every((p) => p.colors.every((c) => s.pieces[c]!.every((i) => i >= HOME)));
}

/** End the current throw: take a bonus throw if one was earned, else pass the turn. */
function finishThrow(s: GameState): GameState {
  if (s.pendingBonus && s.bonusCount < s.config.rules.maxBonusThrows) {
    return { ...s, phase: 'roll', bonusCount: s.bonusCount + 1, pendingBonus: false };
  }
  return {
    ...s,
    phase: 'roll',
    current: (s.current + 1) % s.config.players.length,
    bonusCount: 0,
    pendingBonus: false,
  };
}

export function roll(s: GameState, rngOrThrow: Rng | Throw = Math.random): GameState {
  if (s.phase !== 'roll') return s;
  const t = typeof rngOrThrow === 'function' ? throwDice(s.config.rules.dice, rngOrThrow) : rngOrThrow;
  const stats = s.stats.map((st, i) =>
    i === s.current && s.bonusCount === 0 ? { ...st, turns: st.turns + 1 } : st,
  );
  let next: GameState = {
    ...s,
    stats,
    phase: 'move',
    lastThrow: t,
    used: t.values.map(() => false),
    pendingBonus: t.bonus,
    seq: s.seq + 1,
    events: [{ type: 'throw', bonus: t.bonus }],
  };
  if (legalMoves(next).length === 0) {
    next = finishThrow({ ...next, events: [...next.events, { type: 'noMoves' }] });
  }
  return next;
}

export function applyMove(s: GameState, move: Move): GameState {
  const legal = legalMoves(s).find(
    (m) => m.color === move.color && m.piece === move.piece && m.dieIndex === move.dieIndex,
  );
  if (!legal) return s;
  const pieces = { ...s.pieces };
  pieces[legal.color] = [...pieces[legal.color]!];
  pieces[legal.color]![legal.piece] = legal.to;
  const back = s.config.rules.startOnBoard ? 0 : -1;
  const stats = s.stats.map((st) => ({ ...st }));
  for (const cap of legal.captures) {
    pieces[cap.color] = [...pieces[cap.color]!];
    pieces[cap.color]![cap.piece] = back;
    stats[ownerOf(s, cap.color)].lost++;
    stats[s.current].captures++;
  }
  const captured = legal.captures.length > 0;
  const hasCaptured = s.hasCaptured.map((h, i) => h || (i === s.current && captured));
  const used = s.used.map((u, i) => u || i === legal.dieIndex);
  let next: GameState = {
    ...s,
    pieces,
    stats,
    hasCaptured,
    used,
    pendingBonus: s.pendingBonus || (captured && s.config.rules.captureBonus),
    seq: s.seq + 1,
    events: [{ type: 'move', move: legal }],
  };
  const team = currentPlayer(s).team;
  if (teamDone(next, team)) {
    return { ...next, phase: 'over', winnerTeam: team, events: [...next.events, { type: 'win', team }] };
  }
  if (legalMoves(next).length === 0) next = finishThrow(next);
  return next;
}

export function isHumanTurn(s: GameState) {
  return s.phase !== 'over' && currentPlayer(s).kind === 'human';
}

/** Players on the winning team. */
export function winners(s: GameState) {
  return s.winnerTeam === null ? [] : s.config.players.filter((p) => p.team === s.winnerTeam);
}
