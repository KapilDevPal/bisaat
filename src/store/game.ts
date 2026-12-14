import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { applyMove, currentPlayer, roll } from '../engine/rules';
import { GameState, Move } from '../engine/types';

interface GameStore {
  game: GameState | null;
  /** The position before the last human move of this throw, for Undo. */
  undoState: GameState | null;
  start: (g: GameState) => void;
  roll: () => void;
  move: (m: Move) => void;
  undo: () => void;
  markRecorded: () => void;
  clear: () => void;
}

/** The game in progress. It is saved on the phone so it can be continued later. */
export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      game: null,
      undoState: null,
      start: (game) => set({ game, undoState: null }),
      roll: () => {
        const g = get().game;
        if (g) set({ game: roll(g), undoState: null });
      },
      move: (m) => {
        const g = get().game;
        if (!g) return;
        const human = currentPlayer(g).kind === 'human';
        const next = applyMove(g, m);
        // Undo is only offered while the same human is still playing out the same throw.
        const keep = human && next.phase === 'move' && next.current === g.current;
        set({ game: next, undoState: keep ? g : null });
      },
      undo: () => {
        const prev = get().undoState;
        if (prev) set({ game: { ...prev, seq: (get().game?.seq ?? prev.seq) + 1, events: [] }, undoState: null });
      },
      markRecorded: () => {
        const g = get().game;
        if (g) set({ game: { ...g, recorded: true } });
      },
      clear: () => set({ game: null, undoState: null }),
    }),
    {
      name: 'chaupar-game',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ game: s.game && s.game.phase !== 'over' && !s.game.recorded ? s.game : null }),
    },
  ),
);
