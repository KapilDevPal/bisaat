import { HOME } from '../engine/board';
import { buildPlayers, createGame, makeConfig, makeRules, SeatSetup } from '../engine/rules';
import { Color, DiceKind, Difficulty, GameState, Ruleset } from '../engine/types';

export type Goal = { type: 'win' } | { type: 'home'; count: number } | { type: 'capture'; count: number };

export interface Challenge {
  id: string;
  ruleset: Ruleset;
  dice: DiceKind;
  /** Opponent bots. With `partner`, it is a 2 v 2 team game and there must be two opponents. */
  opponents: Difficulty[];
  partner?: Difficulty;
  twoColor?: boolean;
  goal: Goal;
  /** Fail if any of your pieces is captured. */
  noLoss?: boolean;
  /** Fail if not done within this many of your turns. */
  maxTurns?: number;
  /** Your turns needed for [3 stars, 2 stars]. */
  stars: [number, number];
  initial?: Partial<Record<Color, number[]>>;
}

const W: Goal = { type: 'win' };

export const CHALLENGES: Challenge[] = [
  { id: 'c1', ruleset: 'quick', dice: 'pasa', opponents: ['easy'], goal: { type: 'home', count: 1 }, stars: [10, 14] },
  { id: 'c2', ruleset: 'quick', dice: 'pasa', opponents: ['easy'], goal: { type: 'capture', count: 1 }, stars: [6, 10] },
  { id: 'c3', ruleset: 'quick', dice: 'pasa', opponents: ['easy'], goal: W, stars: [12, 18] },
  { id: 'c4', ruleset: 'classic', dice: 'pasa', opponents: ['easy'], goal: { type: 'capture', count: 2 }, stars: [15, 25] },
  { id: 'c5', ruleset: 'quick', dice: 'pasa', opponents: ['easy'], goal: W, noLoss: true, stars: [12, 18] },
  { id: 'c6', ruleset: 'quick', dice: 'cowrie', opponents: ['easy'], goal: W, stars: [32, 42] },
  { id: 'c7', ruleset: 'quick', dice: 'pasa', opponents: ['easy', 'easy'], goal: W, stars: [12, 18] },
  { id: 'c8', ruleset: 'classic', dice: 'pasa', opponents: ['easy'], goal: { type: 'home', count: 2 }, stars: [20, 28] },
  { id: 'c9', ruleset: 'quick', dice: 'pasa', opponents: ['medium'], goal: W, maxTurns: 30, stars: [14, 20] },
  { id: 'c10', ruleset: 'quick', dice: 'pasa', opponents: ['easy', 'easy'], partner: 'medium', goal: W, stars: [14, 20] },
  { id: 'c11', ruleset: 'classic', dice: 'pasa', opponents: ['easy', 'easy'], goal: { type: 'capture', count: 3 }, stars: [20, 30] },
  { id: 'c12', ruleset: 'quick', dice: 'pasa', opponents: ['medium'], goal: W, noLoss: true, stars: [13, 18] },
  { id: 'c13', ruleset: 'quick', dice: 'pasa', opponents: ['easy', 'easy', 'easy'], goal: W, stars: [13, 18] },
  { id: 'c14', ruleset: 'classic', dice: 'cowrie', opponents: ['medium'], goal: W, stars: [85, 105] },
  { id: 'c15', ruleset: 'classic', dice: 'pasa', opponents: ['medium'], twoColor: true, goal: W, stars: [58, 70] },
  {
    id: 'c16',
    ruleset: 'quick',
    dice: 'pasa',
    opponents: ['medium'],
    goal: W,
    initial: { red: [0, 0], yellow: [16, 10] },
    stars: [14, 20],
  },
  {
    id: 'c17',
    ruleset: 'classic',
    dice: 'pasa',
    opponents: ['easy'],
    goal: W,
    initial: { red: [-1, -1, -1, -1], yellow: [40, 30, -1, -1] },
    stars: [24, 32],
  },
  { id: 'c18', ruleset: 'classic', dice: 'pasa', opponents: ['hard'], goal: W, stars: [32, 42] },
  { id: 'c19', ruleset: 'classic', dice: 'pasa', opponents: ['hard', 'hard'], partner: 'medium', goal: W, stars: [34, 44] },
  { id: 'c20', ruleset: 'classic', dice: 'pasa', opponents: ['hard', 'medium', 'medium'], goal: W, stars: [36, 46] },
];

export const getChallenge = (id: string) => CHALLENGES.find((c) => c.id === id);

export function startChallenge(ch: Challenge, you: string, botName: (i: number) => string): GameState {
  const bot = (d: Difficulty, i: number): SeatSetup => ({ name: botName(i), kind: 'bot', difficulty: d });
  const me: SeatSetup = { name: you, kind: 'human', difficulty: 'easy' };
  let seats: SeatSetup[];
  if (ch.partner) {
    // Partners sit opposite: seats 0 and 2 are a team.
    seats = [me, bot(ch.opponents[0], 1), bot(ch.partner, 2), bot(ch.opponents[1], 3)];
  } else seats = [me, ...ch.opponents.map((d, i) => bot(d, i + 1))];
  const players = buildPlayers(seats, { teams: !!ch.partner, twoColor: ch.twoColor });
  const config = makeConfig('challenge', makeRules(ch.ruleset, ch.dice), players, ch.id);
  return createGame(config, ch.initial);
}

export type ChallengeStatus = 'playing' | 'won' | 'lost';

function piecesHome(s: GameState) {
  return s.config.players[0].colors.reduce((n, c) => n + s.pieces[c]!.filter((i) => i >= HOME).length, 0);
}

/** The human is always player 0 in a challenge. */
export function challengeStatus(ch: Challenge, s: GameState): ChallengeStatus {
  const me = s.stats[0];
  const done =
    ch.goal.type === 'win'
      ? s.winnerTeam === s.config.players[0].team
      : ch.goal.type === 'home'
        ? piecesHome(s) >= ch.goal.count
        : me.captures >= ch.goal.count;
  if (ch.noLoss && me.lost > 0) return 'lost';
  if (done) return 'won';
  if (ch.maxTurns && me.turns > ch.maxTurns) return 'lost';
  if (s.phase === 'over') return 'lost';
  return 'playing';
}

export function starsFor(ch: Challenge, s: GameState): 1 | 2 | 3 {
  const t = s.stats[0].turns;
  return t <= ch.stars[0] ? 3 : t <= ch.stars[1] ? 2 : 1;
}
