import { buildPlayers, createGame, makeConfig, makeRules } from './engine/rules';
import { Difficulty, GameState, Ruleset } from './engine/types';

export interface BoardTheme {
  id: string;
  price: number;
  /** Frame gradient, light to dark. */
  frame: [string, string, string];
  cell: string;
  cellAlt: string;
  grid: string;
}

export const BOARD_THEMES: BoardTheme[] = [
  { id: 'royal', price: 0, frame: ['#9A5E2E', '#6E3F1C', '#4A2810'], cell: '#F7EAC9', cellAlt: '#EEDCB2', grid: '#9C7443' },
  { id: 'marble', price: 500, frame: ['#EDE9E1', '#C4BCAE', '#8E8679'], cell: '#FCFAF4', cellAlt: '#F0EADF', grid: '#A89C86' },
  { id: 'crimson', price: 800, frame: ['#B4372F', '#7E1C18', '#4E0E0B'], cell: '#F8E7C6', cellAlt: '#F0D9AE', grid: '#A0663A' },
  { id: 'night', price: 1000, frame: ['#454B8C', '#292E66', '#14163A'], cell: '#EEE7D3', cellAlt: '#DED5BC', grid: '#7D7458' },
  { id: 'jade', price: 1500, frame: ['#3B8C66', '#21603F', '#0F3A26'], cell: '#F5F1DF', cellAlt: '#E6DFC4', grid: '#8A8A5E' },
];

export const boardTheme = (id: string) => BOARD_THEMES.find((b) => b.id === id) ?? BOARD_THEMES[0];

export type HairStyle = 'short' | 'long' | 'bun' | 'turban' | 'crown' | 'tiara';

export interface AvatarDef {
  id: string;
  price: number;
  skin: string;
  hair: string;
  style: HairStyle;
  /** Clothing colour at the bottom of the portrait. */
  cloth: string;
  bindi?: boolean;
  beard?: boolean;
}

export const AVATARS: AvatarDef[] = [
  { id: 'arjun', price: 0, skin: '#E2A97E', hair: '#2A1A10', style: 'short', cloth: '#E8B321' },
  { id: 'meera', price: 0, skin: '#D99D72', hair: '#1E120A', style: 'long', cloth: '#C0281F', bindi: true },
  { id: 'dev', price: 0, skin: '#C68A5F', hair: '#24160C', style: 'short', cloth: '#2F8A3E' },
  { id: 'tara', price: 0, skin: '#E6B48A', hair: '#2B1A0F', style: 'bun', cloth: '#1F63D8', bindi: true },
  { id: 'raja', price: 400, skin: '#D39A6C', hair: '#1B1009', style: 'crown', cloth: '#7A1A17', beard: true },
  { id: 'rani', price: 400, skin: '#E0A57A', hair: '#1B1009', style: 'tiara', cloth: '#8E3FA8', bindi: true },
  { id: 'senapati', price: 600, skin: '#B97D52', hair: '#1B1009', style: 'turban', cloth: '#C26A1E', beard: true },
];

export const avatarDef = (id: string) => AVATARS.find((a) => a.id === id) ?? AVATARS[0];

/** Avatars handed to computer players, by seat. */
export const BOT_AVATARS = ['meera', 'dev', 'tara', 'raja'];
/** Portraits that suit each computer player's name. */
export const BOT_AVATAR_BY_NAME: Record<string, string> = { Raja: 'raja', Rani: 'meera', Mantri: 'dev', Senapati: 'senapati' };

export interface TournamentRound {
  ruleset: Ruleset;
  opponent: Difficulty;
  reward: number;
}

/** Quarter-final, semi-final, final. */
export const TOURNAMENT: TournamentRound[] = [
  { ruleset: 'quick', opponent: 'easy', reward: 100 },
  { ruleset: 'quick', opponent: 'medium', reward: 200 },
  { ruleset: 'classic', opponent: 'hard', reward: 500 },
];

export function startTournamentRound(round: number, you: string, opponentName: string): GameState {
  const r = TOURNAMENT[round];
  const players = buildPlayers(
    [
      { name: you, kind: 'human', difficulty: 'easy' },
      { name: opponentName, kind: 'bot', difficulty: r.opponent },
    ],
    { twoColor: r.ruleset === 'classic' },
  );
  const config = { ...makeConfig('tournament', makeRules(r.ruleset, 'pasa'), players), tournamentRound: round };
  return createGame(config);
}

/** Coins for winning an ordinary game, by the strongest computer opponent. */
export function winReward(levels: Difficulty[]): number {
  if (levels.includes('hard')) return 150;
  if (levels.includes('medium')) return 100;
  if (levels.length > 0) return 50;
  return 20;
}
