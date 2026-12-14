import { Color, COLORS } from './types';

/**
 * The board is a cross drawn on a 19 x 19 grid: four arms of 3 columns x 8 rows around a 3 x 3 centre.
 * Each colour's path is the South path rotated by 90 degrees per seat.
 *
 * Path indices for one colour:
 *   0..7    down the middle column of its own arm (index 7 is the arm's tip, a safe square)
 *   8..74   counter-clockwise round the outer columns of all four arms
 *   75..82  back through its own tip and up the middle column of its own arm
 *   83      home (the centre)
 */
export const GRID = 19;
export const MIDDLE_END = 7;
export const LOOP_START = 8;
export const LOOP_END = 74;
export const HOME = 83;
/** Squares in one lap of the shared track, counting the own tip (index 7). */
export const LAP = LOOP_END - MIDDLE_END + 1;

export type Cell = [row: number, col: number];

function southPath(): Cell[] {
  const p: Cell[] = [];
  for (let r = 11; r <= 18; r++) p.push([r, 9]);
  p.push([18, 10]);
  for (let r = 17; r >= 11; r--) p.push([r, 10]);
  for (let c = 11; c <= 18; c++) p.push([10, c]);
  p.push([9, 18]);
  for (let c = 18; c >= 11; c--) p.push([8, c]);
  for (let r = 7; r >= 0; r--) p.push([r, 10]);
  p.push([0, 9]);
  for (let r = 0; r <= 7; r++) p.push([r, 8]);
  for (let c = 7; c >= 0; c--) p.push([8, c]);
  p.push([9, 0]);
  for (let c = 0; c <= 7; c++) p.push([10, c]);
  for (let r = 11; r <= 18; r++) p.push([r, 8]);
  for (let r = 18; r >= 11; r--) p.push([r, 9]);
  return p;
}

/** Rotate a cell 90 degrees counter-clockwise on screen (South arm becomes East arm). */
export function rotateCell([r, c]: Cell, times: number): Cell {
  let cell: Cell = [r, c];
  for (let i = 0; i < times; i++) cell = [GRID - 1 - cell[1], cell[0]];
  return cell;
}

export const seatOf = (color: Color) => COLORS.indexOf(color);
export const cellKey = ([r, c]: Cell) => r * GRID + c;

const SOUTH = southPath();
export const PATHS: Record<Color, Cell[]> = Object.fromEntries(
  COLORS.map((color) => [color, SOUTH.map((cell) => rotateCell(cell, seatOf(color)))]),
) as Record<Color, Cell[]>;

/** cellKey -> path index, for the shared part of each colour's path (tip and loop). */
export const CELL_INDEX: Record<Color, Map<number, number>> = Object.fromEntries(
  COLORS.map((color) => {
    const m = new Map<number, number>();
    PATHS[color].forEach((cell, i) => {
      if (i >= MIDDLE_END && i <= LOOP_END) m.set(cellKey(cell), i);
    });
    return [color, m];
  }),
) as Record<Color, Map<number, number>>;

/** Safe squares: each arm's tip and the fourth square from the outer edge on both side columns. */
const SOUTH_SAFE: Cell[] = [
  [18, 9],
  [15, 8],
  [15, 10],
];
export const SAFE_KEYS = new Set<number>(
  [0, 1, 2, 3].flatMap((t) => SOUTH_SAFE.map((c) => cellKey(rotateCell(c, t)))),
);

export function isSafeCell(cell: Cell) {
  return SAFE_KEYS.has(cellKey(cell));
}

/** True if a square is on the shared track, where pieces of different colours can meet. */
export function isShared(index: number) {
  return index >= MIDDLE_END && index <= LOOP_END;
}

export type CellKind = 'arm' | 'safe' | 'center' | 'none';

export function cellKind(r: number, c: number): CellKind {
  const inV = c >= 8 && c <= 10;
  const inH = r >= 8 && r <= 10;
  if (inV && inH) return 'center';
  if (!inV && !inH) return 'none';
  return SAFE_KEYS.has(r * GRID + c) ? 'safe' : 'arm';
}

/** Which colour's arm a cell belongs to (for tinting the middle columns). */
export function armOf(r: number, c: number): Color | null {
  if (c >= 8 && c <= 10 && r >= 11) return 'red';
  if (r >= 8 && r <= 10 && c >= 11) return 'green';
  if (c >= 8 && c <= 10 && r <= 7) return 'yellow';
  if (r >= 8 && r <= 10 && c <= 7) return 'blue';
  return null;
}

/**
 * The path indices a piece walks through to get from `from` to `to`, not counting `from`.
 * Handles the extra lap (index drops back to the tip). Returns [] for jumps such as entering or being captured.
 */
export function walkIndices(from: number, to: number): number[] {
  if (from < 0 || to === from) return [];
  const out: number[] = [];
  if (to > from) {
    for (let i = from + 1; i <= to; i++) out.push(i);
  } else if (to >= MIDDLE_END && from >= LOOP_START) {
    for (let i = from + 1; i <= LOOP_END; i++) out.push(i);
    for (let i = MIDDLE_END; i <= to; i++) out.push(i);
  }
  return out;
}
