import { CELL_INDEX, cellKind, cellKey, HOME, LAP, LOOP_END, LOOP_START, MIDDLE_END, PATHS, SAFE_KEYS } from '../src/engine/board';
import { fixedThrow, HIT_CHANCE, isPasaBonus, throwDice } from '../src/engine/dice';
import { applyMove, buildPlayers, createGame, legalMoves, makeConfig, makeRules, roll } from '../src/engine/rules';
import { COLORS, GameState } from '../src/engine/types';

const seat = (name: string) => ({ name, kind: 'human' as const, difficulty: 'easy' as const });

function game(opts: { ruleset?: 'classic' | 'quick'; players?: number; teams?: boolean; twoColor?: boolean } = {}) {
  const rules = makeRules(opts.ruleset ?? 'classic', 'pasa');
  const players = buildPlayers(
    Array.from({ length: opts.players ?? 2 }, (_, i) => seat(`P${i}`)),
    { teams: opts.teams, twoColor: opts.twoColor },
  );
  return createGame(makeConfig('local', rules, players));
}

describe('board', () => {
  test('every path has HOME squares, each step to a neighbour (diagonal only at inner corners)', () => {
    for (const c of COLORS) {
      const p = PATHS[c];
      expect(p).toHaveLength(HOME);
      for (let i = 1; i < p.length; i++) {
        const d = Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]));
        expect(d).toBe(1);
      }
      for (const [r, col] of p) expect(cellKind(r, col)).not.toMatch(/none|center/);
    }
  });

  test('the loop visits 67 distinct squares, and all colours share one 68-square track', () => {
    const all = new Set<number>();
    for (const c of COLORS) {
      const loop = PATHS[c].slice(LOOP_START, LOOP_END + 1).map(cellKey);
      expect(new Set(loop).size).toBe(67);
      CELL_INDEX[c].forEach((_, k) => all.add(k));
    }
    expect(all.size).toBe(68);
  });

  test('12 safe squares, all on the track', () => {
    expect(SAFE_KEYS.size).toBe(12);
    const track = new Set<number>();
    COLORS.forEach((c) => CELL_INDEX[c].forEach((_, k) => track.add(k)));
    SAFE_KEYS.forEach((k) => expect(track.has(k)).toBe(true));
  });
});

describe('dice', () => {
  test('pasa bonus on triples and double sixes', () => {
    expect(isPasaBonus([2, 2, 2])).toBe(true);
    expect(isPasaBonus([6, 6, 1])).toBe(true);
    expect(isPasaBonus([6, 5, 1])).toBe(false);
  });
  test('cowrie throw yields one value', () => {
    const t = throwDice('cowrie', () => 0.1);
    expect(t.values).toEqual([12]);
    expect(t.bonus).toBe(false);
  });
  test('hit chance tables are probabilities', () => {
    for (const k of ['pasa', 'cowrie'] as const) {
      HIT_CHANCE[k].forEach((p) => expect(p).toBeGreaterThanOrEqual(0));
      HIT_CHANCE[k].forEach((p) => expect(p).toBeLessThanOrEqual(1 + 1e-9));
    }
    const cowrieTotal = HIT_CHANCE.cowrie.reduce((a, b) => a + b, 0);
    expect(cowrieTotal).toBeCloseTo(1);
  });
});

describe('rules', () => {
  test('pieces wait in the centre until an entry throw', () => {
    let s = game();
    s = roll(s, fixedThrow('pasa', [2, 5, 5]));
    expect(s.events.some((e) => e.type === 'noMoves')).toBe(true);
    expect(s.current).toBe(1);
    s = roll(s, fixedThrow('pasa', [6, 2, 5]));
    expect(s.phase).toBe('move');
    const entry = legalMoves(s).find((m) => m.value === 6)!;
    expect(entry.to).toBe(0);
  });

  test('each pasa die moves separately and the turn passes when used', () => {
    let s = game({ ruleset: 'quick' });
    s = roll(s, fixedThrow('pasa', [1, 2, 5]));
    for (let i = 0; i < 3; i++) s = applyMove(s, legalMoves(s)[0]);
    expect(s.pieces.red![0]).toBe(8);
    expect(s.current).toBe(1);
    expect(s.stats[0].turns).toBe(1);
  });

  test('landing on an opponent captures and gives an extra throw', () => {
    const base = game({ ruleset: 'quick' });
    // red at 10, yellow sitting on red's index 12 cell
    const target = PATHS.red[12];
    const yIdx = CELL_INDEX.yellow.get(cellKey(target))!;
    let s: GameState = { ...base, pieces: { red: [10, 0], yellow: [yIdx, 0] } };
    s = roll(s, fixedThrow('pasa', [2, 1, 5]));
    const cap = legalMoves(s).find((m) => m.value === 2 && m.piece === 0)!;
    expect(cap.captures).toHaveLength(1);
    s = applyMove(s, cap);
    expect(s.pieces.yellow![0]).toBe(0); // quick: back to the first square
    expect(s.hasCaptured[0]).toBe(true);
    s = applyMove(s, legalMoves(s)[0]);
    s = applyMove(s, legalMoves(s)[0]);
    expect(s.current).toBe(0); // extra throw
    expect(s.phase).toBe('roll');
  });

  test('no captures on safe squares', () => {
    const base = game({ ruleset: 'quick' });
    const safeIdx = PATHS.red.findIndex((c, i) => i >= LOOP_START && SAFE_KEYS.has(cellKey(c)));
    const yIdx = CELL_INDEX.yellow.get(cellKey(PATHS.red[safeIdx]))!;
    let s: GameState = { ...base, pieces: { red: [safeIdx - 1, 0], yellow: [yIdx, 0] } };
    s = roll(s, fixedThrow('pasa', [1, 2, 5]));
    const m = legalMoves(s).find((x) => x.value === 1 && x.piece === 0)!;
    expect(m.captures).toHaveLength(0);
  });

  test('classic needs a capture before the home stretch, and an exact throw home', () => {
    const base = game();
    let s: GameState = { ...base, pieces: { red: [LOOP_END - 1, -1, -1, -1], yellow: [-1, -1, -1, -1] } };
    s = roll(s, fixedThrow('pasa', [2, 2, 5]));
    // No capture yet: the piece laps round again instead of entering the home path.
    const lap = legalMoves(s).find((m) => m.value === 2)!;
    expect(lap.to).toBe(LOOP_END + 1 - LAP);
    expect(PATHS.red[lap.to]).toEqual(PATHS.red[MIDDLE_END]);
    s = { ...base, pieces: { red: [HOME - 2, -1, -1, -1], yellow: [-1, -1, -1, -1] }, hasCaptured: [true, false] };
    s = roll(s, fixedThrow('pasa', [5, 2, 5]));
    const moves = legalMoves(s);
    expect(moves.every((m) => m.to <= HOME)).toBe(true);
    expect(moves.map((m) => m.value)).toEqual([2]);
  });

  test('with cowries an overshoot still finishes', () => {
    const rules = makeRules('quick', 'cowrie');
    const base = createGame(makeConfig('local', rules, buildPlayers([seat('A'), seat('B')])));
    let s: GameState = { ...base, pieces: { red: [HOME - 1, 0], yellow: [0, 0] } };
    s = roll(s, fixedThrow('cowrie', [3]));
    expect(legalMoves(s).find((m) => m.piece === 0)!.to).toBe(HOME);
  });

  test('a player wins when all their pieces are home', () => {
    const base = game({ ruleset: 'quick' });
    let s: GameState = { ...base, pieces: { red: [HOME, HOME - 1], yellow: [0, 0] } };
    s = roll(s, fixedThrow('pasa', [1, 2, 5]));
    s = applyMove(s, legalMoves(s).find((m) => m.value === 1)!);
    expect(s.phase).toBe('over');
    expect(s.winnerTeam).toBe(0);
  });

  test('partners do not capture each other; team wins together', () => {
    const base = game({ ruleset: 'quick', players: 4, teams: true });
    const target = PATHS.red[12];
    const yIdx = CELL_INDEX.yellow.get(cellKey(target))!;
    let s: GameState = { ...base, pieces: { ...base.pieces, red: [10, 0], yellow: [yIdx, 0] } };
    s = roll(s, fixedThrow('pasa', [2, 1, 5]));
    expect(legalMoves(s).find((m) => m.value === 2 && m.piece === 0)!.captures).toHaveLength(0);

    s = { ...base, pieces: { red: [HOME, HOME - 1], green: [0, 0], yellow: [HOME, HOME], blue: [0, 0] } };
    s = roll(s, fixedThrow('pasa', [1, 2, 5]));
    s = applyMove(s, legalMoves(s).find((m) => m.value === 1)!);
    expect(s.winnerTeam).toBe(0);
  });

  test('two-colour player can move either colour', () => {
    let s = game({ ruleset: 'quick', twoColor: true });
    s = roll(s, fixedThrow('pasa', [1, 2, 5]));
    const colors = new Set(legalMoves(s).map((m) => m.color));
    expect([...colors].sort()).toEqual(['red', 'yellow']);
  });

  test('bonus throws are capped', () => {
    let s = game({ ruleset: 'quick' });
    for (let i = 0; i < 10 && s.current === 0; i++) {
      s = roll(s, fixedThrow('pasa', [6, 6, 6]));
      while (s.phase === 'move') s = applyMove(s, legalMoves(s)[0]);
    }
    expect(s.current).toBe(1);
    expect(s.stats[0].turns).toBe(1);
  });
});
