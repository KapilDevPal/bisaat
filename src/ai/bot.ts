import { CELL_INDEX, cellKey, HOME, isSafeCell, isShared, LOOP_START, PATHS } from '../engine/board';
import { HIT_CHANCE, Rng } from '../engine/dice';
import { applyMove, legalMoves } from '../engine/rules';
import { Color, Difficulty, GameState, Move } from '../engine/types';

const pieceValue = (idx: number) => (idx < 0 ? 0 : idx >= HOME ? HOME + 25 : idx + 10);

/** Chance that an enemy hits a piece of `color` sitting at `idx` on their next throw. */
function danger(s: GameState, color: Color, idx: number, team: number) {
  if (!isShared(idx) || idx < LOOP_START) return 0;
  const cell = PATHS[color][idx];
  if (isSafeCell(cell)) return 0;
  const key = cellKey(cell);
  const chance = HIT_CHANCE[s.config.rules.dice];
  let safe = 1;
  for (const p of s.config.players) {
    if (p.team === team) continue;
    for (const c of p.colors) {
      const target = CELL_INDEX[c].get(key);
      if (target === undefined || target < LOOP_START) continue;
      for (const at of s.pieces[c]!) {
        if (at < 0 || at >= target) continue;
        const d = target - at;
        if (d < chance.length) safe *= 1 - chance[d];
      }
    }
  }
  return 1 - safe;
}

/** Position score from the point of view of `playerIndex`'s team. */
export function evaluate(s: GameState, playerIndex: number, withDanger = true): number {
  const team = s.config.players[playerIndex].team;
  if (s.winnerTeam !== null) return s.winnerTeam === team ? 1e6 : -1e6;
  let score = 0;
  for (const p of s.config.players) {
    const mine = p.team === team;
    for (const c of p.colors)
      for (const idx of s.pieces[c]!) {
        const v = pieceValue(idx);
        if (mine) {
          score += v;
          if (withDanger) score -= danger(s, c, idx, team) * v;
        } else score -= 0.9 * v;
      }
  }
  // An earned extra throw is worth having.
  if (s.current === playerIndex && s.phase === 'roll' && s.bonusCount > 0) score += 6;
  return score;
}

/** Drop moves that are identical in effect (same colour, square and die value). */
function distinct(moves: Move[]): Move[] {
  const seen = new Set<string>();
  return moves.filter((m) => {
    const k = `${m.color}:${m.from}:${m.value}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Best score reachable by playing out the rest of this throw. */
function planScore(s: GameState, me: number): number {
  if (s.phase !== 'move' || s.current !== me) return evaluate(s, me);
  let best = -Infinity;
  for (const m of distinct(legalMoves(s))) best = Math.max(best, planScore(applyMove(s, m), me));
  return best;
}

export function chooseMove(s: GameState, difficulty: Difficulty, rng: Rng = Math.random): Move | null {
  const moves = distinct(legalMoves(s));
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];
  const me = s.current;

  if (difficulty === 'easy') {
    if (rng() < 0.35) return moves[Math.floor(rng() * moves.length)];
    const scored = moves.map((m) => ({ m, v: evaluate(applyMove(s, m), me, false) + rng() * 12 }));
    return scored.sort((a, b) => b.v - a.v)[0].m;
  }

  const score =
    difficulty === 'hard'
      ? (m: Move) => planScore(applyMove(s, m), me)
      : (m: Move) => evaluate(applyMove(s, m), me);
  let best = moves[0];
  let bestV = -Infinity;
  for (const m of moves) {
    const v = score(m) + rng() * 0.01;
    if (v > bestV) {
      bestV = v;
      best = m;
    }
  }
  return best;
}
