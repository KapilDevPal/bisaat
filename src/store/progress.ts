import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { GameMode } from '../engine/types';

export interface Stats {
  played: number;
  won: number;
  captures: number;
  lost: number;
  home: number;
  streak: number;
  bestStreak: number;
  winsByMode: Partial<Record<GameMode, number>>;
}

const EMPTY_STATS: Stats = { played: 0, won: 0, captures: 0, lost: 0, home: 0, streak: 0, bestStreak: 0, winsByMode: {} };

interface ProgressState {
  /** Best stars per challenge id. */
  stars: Record<string, number>;
  coins: number;
  owned: string[];
  board: string;
  avatar: string;
  /** Tournament round reached: 0 = quarter-final, 1 = semi-final, 2 = final. */
  tournamentRound: number;
  tournamentsWon: number;
  stats: Stats;
  /** Returns how many new stars were earned. */
  recordStars: (id: string, stars: number) => number;
  addCoins: (n: number) => void;
  buy: (id: string, price: number) => boolean;
  equip: (kind: 'board' | 'avatar', id: string) => void;
  setTournamentRound: (round: number) => void;
  winTournament: () => void;
  recordGame: (g: { mode: GameMode; won: boolean; captures: number; lost: number; home: number }) => void;
  resetChallenges: () => void;
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      stars: {},
      coins: 0,
      owned: ['royal', 'arjun', 'meera', 'dev', 'tara'],
      board: 'royal',
      avatar: 'arjun',
      tournamentRound: 0,
      tournamentsWon: 0,
      stats: EMPTY_STATS,
      recordStars: (id, n) => {
        const before = get().stars[id] ?? 0;
        if (n <= before) return 0;
        set((s) => ({ stars: { ...s.stars, [id]: n } }));
        return n - before;
      },
      addCoins: (n) => set((s) => ({ coins: s.coins + n })),
      buy: (id, price) => {
        const s = get();
        if (s.owned.includes(id) || s.coins < price) return false;
        set({ coins: s.coins - price, owned: [...s.owned, id] });
        return true;
      },
      equip: (kind, id) => set(kind === 'board' ? { board: id } : { avatar: id }),
      setTournamentRound: (tournamentRound) => set({ tournamentRound }),
      winTournament: () => set((s) => ({ tournamentRound: 0, tournamentsWon: s.tournamentsWon + 1 })),
      recordGame: ({ mode, won, captures, lost, home }) =>
        set((s) => {
          const streak = won ? s.stats.streak + 1 : 0;
          return {
            stats: {
              played: s.stats.played + 1,
              won: s.stats.won + (won ? 1 : 0),
              captures: s.stats.captures + captures,
              lost: s.stats.lost + lost,
              home: s.stats.home + home,
              streak,
              bestStreak: Math.max(s.stats.bestStreak, streak),
              winsByMode: won ? { ...s.stats.winsByMode, [mode]: (s.stats.winsByMode[mode] ?? 0) + 1 } : s.stats.winsByMode,
            },
          };
        }),
      resetChallenges: () => set({ stars: {} }),
    }),
    { name: 'chaupar-progress', version: 2, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
