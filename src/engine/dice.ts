import { DiceKind, Throw } from './types';

export type Rng = () => number;

/** Faces of a four-sided long die (pasa). */
export const PASA_FACES = [1, 2, 5, 6];
export const PASA_COUNT = 3;
export const COWRIE_COUNT = 7;

/** Value of a cowrie throw by number of shells landing mouth-up. */
export const COWRIE_VALUES = [25, 10, 2, 3, 4, 5, 6, 12];
export const COWRIE_GRACES = [6, 10, 25];

/** Throws that let a waiting piece enter the board. */
export const ENTRY_VALUES: Record<DiceKind, number[]> = {
  pasa: [1, 6],
  cowrie: COWRIE_GRACES,
};

export function throwDice(kind: DiceKind, rng: Rng): Throw {
  if (kind === 'pasa') {
    const faces = Array.from({ length: PASA_COUNT }, () => PASA_FACES[Math.floor(rng() * 4)]);
    return { values: faces, faces, bonus: isPasaBonus(faces) };
  }
  const shells = Array.from({ length: COWRIE_COUNT }, () => rng() < 0.5);
  const value = COWRIE_VALUES[shells.filter(Boolean).length];
  return { values: [value], faces: shells, bonus: COWRIE_GRACES.includes(value) };
}

/** Pasa: a triple, or two or more sixes, earns another throw. */
export function isPasaBonus(faces: number[]) {
  return faces.every((f) => f === faces[0]) || faces.filter((f) => f === 6).length >= 2;
}

/** Build a throw from fixed values (used by tests and scripted challenges). */
export function fixedThrow(kind: DiceKind, values: number[]): Throw {
  if (kind === 'pasa') return { values, faces: values, bonus: isPasaBonus(values) };
  const ups = COWRIE_VALUES.indexOf(values[0]);
  const shells = Array.from({ length: COWRIE_COUNT }, (_, i) => i < ups);
  return { values, faces: shells, bonus: COWRIE_GRACES.includes(values[0]) };
}

function binom(n: number, k: number) {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

/**
 * Chance that one throw lets a single piece travel exactly `d` squares
 * (for pasa, any subset of the three dice can be spent on that piece).
 */
export const HIT_CHANCE: Record<DiceKind, number[]> = (() => {
  const pasa = new Array(40).fill(0);
  const total = 4 ** PASA_COUNT;
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++)
      for (let c = 0; c < 4; c++) {
        const f = [PASA_FACES[a], PASA_FACES[b], PASA_FACES[c]];
        const sums = new Set<number>();
        for (let mask = 1; mask < 8; mask++) {
          let s = 0;
          for (let i = 0; i < 3; i++) if (mask & (1 << i)) s += f[i];
          sums.add(s);
        }
        sums.forEach((s) => (pasa[s] += 1 / total));
      }
  const cowrie = new Array(40).fill(0);
  COWRIE_VALUES.forEach((v, ups) => (cowrie[v] += binom(COWRIE_COUNT, ups) / 2 ** COWRIE_COUNT));
  return { pasa, cowrie };
})();
