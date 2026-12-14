import { chooseMove } from '../src/ai/bot';
import { CELL_INDEX, cellKey, PATHS } from '../src/engine/board';
import { fixedThrow } from '../src/engine/dice';
import { applyMove, buildPlayers, createGame, legalMoves, makeConfig, makeRules, roll } from '../src/engine/rules';
import { DiceKind, Difficulty, GameState } from '../src/engine/types';

/** Small seeded RNG so games are reproducible. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function botGame(levels: Difficulty[], ruleset: 'classic' | 'quick', dice: DiceKind, teams = false) {
  const players = buildPlayers(
    levels.map((d, i) => ({ name: `B${i}`, kind: 'bot' as const, difficulty: d })),
    { teams },
  );
  return createGame(makeConfig('vsComputer', makeRules(ruleset, dice), players));
}

function playOut(s: GameState, seed: number, maxSteps = 20000) {
  const r = rng(seed);
  for (let i = 0; i < maxSteps && s.phase !== 'over'; i++) {
    if (s.phase === 'roll') s = roll(s, r);
    else s = applyMove(s, chooseMove(s, s.config.players[s.current].difficulty, r)!);
  }
  return s;
}

describe('bot', () => {
  test('takes a capture when one is available', () => {
    const base = botGame(['medium', 'easy'], 'quick', 'pasa');
    const yIdx = CELL_INDEX.yellow.get(cellKey(PATHS.red[12]))!;
    let s: GameState = { ...base, pieces: { red: [10, 0], yellow: [yIdx, 0] } };
    s = roll(s, fixedThrow('pasa', [2, 1, 1]));
    const m = chooseMove(s, 'medium')!;
    expect(m.captures.length).toBeGreaterThan(0);
  });

  test('every move it picks is legal', () => {
    let s = botGame(['hard', 'medium', 'easy'], 'classic', 'pasa');
    const r = rng(7);
    for (let i = 0; i < 400 && s.phase !== 'over'; i++) {
      if (s.phase === 'roll') s = roll(s, r);
      else {
        const m = chooseMove(s, s.config.players[s.current].difficulty, r)!;
        expect(legalMoves(s)).toContainEqual(m);
        s = applyMove(s, m);
      }
    }
  });

  test.each([
    ['quick', 'pasa'],
    ['quick', 'cowrie'],
    ['classic', 'pasa'],
    ['classic', 'cowrie'],
  ] as const)('%s/%s games finish', (ruleset, dice) => {
    const s = playOut(botGame(['medium', 'easy', 'hard', 'easy'], ruleset, dice), 42);
    expect(s.phase).toBe('over');
  });

  test('team game finishes', () => {
    const s = playOut(botGame(['medium', 'easy', 'medium', 'easy'], 'quick', 'pasa', true), 3);
    expect(s.phase).toBe('over');
  });

  test('medium beats easy more often than not', () => {
    let wins = 0;
    for (let g = 0; g < 30; g++) {
      const s = playOut(botGame(['medium', 'easy'], 'quick', 'pasa'), 1000 + g);
      if (s.winnerTeam === 0) wins++;
    }
    expect(wins).toBeGreaterThan(15);
  });
});
