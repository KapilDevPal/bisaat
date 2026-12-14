import { chooseMove } from '../src/ai/bot';
import { CHALLENGES, challengeStatus, startChallenge, starsFor } from '../src/challenges/challenges';
import { HOME } from '../src/engine/board';
import { applyMove, roll } from '../src/engine/rules';
import { GameState } from '../src/engine/types';

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe('challenges', () => {
  test('20 challenges with unique ids', () => {
    expect(CHALLENGES).toHaveLength(20);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(20);
  });

  test.each(CHALLENGES.map((c) => [c.id, c] as const))('%s sets up a playable game that resolves', (_, ch) => {
    let s = startChallenge(ch, 'You', (i) => `Bot ${i}`);
    expect(s.config.players[0].kind).toBe('human');
    if (ch.partner) expect(s.config.players[2].team).toBe(s.config.players[0].team);
    // Let a medium bot play the human seat until the challenge resolves.
    const r = rng(11);
    for (let i = 0; i < 20000 && challengeStatus(ch, s) === 'playing'; i++) {
      if (s.phase === 'roll') s = roll(s, r);
      else {
        const p = s.config.players[s.current];
        s = applyMove(s, chooseMove(s, p.kind === 'human' ? 'medium' : p.difficulty, r)!);
      }
    }
    expect(challengeStatus(ch, s)).not.toBe('playing');
  });

  test('stars follow the turn count', () => {
    const ch = CHALLENGES[0];
    const s: GameState = startChallenge(ch, 'You', () => 'Bot');
    const won = { ...s, pieces: { ...s.pieces, red: [HOME, 0] } };
    expect(challengeStatus(ch, won)).toBe('won');
    expect(starsFor(ch, { ...won, stats: [{ captures: 0, lost: 0, turns: 5 }, s.stats[1]] })).toBe(3);
    expect(starsFor(ch, { ...won, stats: [{ captures: 0, lost: 0, turns: 99 }, s.stats[1]] })).toBe(1);
  });

  test('no-loss challenge fails on a capture', () => {
    const ch = CHALLENGES.find((c) => c.noLoss)!;
    const s = startChallenge(ch, 'You', () => 'Bot');
    expect(challengeStatus(ch, { ...s, stats: [{ captures: 0, lost: 1, turns: 3 }, s.stats[1]] })).toBe('lost');
  });
});
