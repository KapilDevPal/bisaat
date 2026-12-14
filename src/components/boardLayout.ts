import { cellKey, GRID, HOME, PATHS, seatOf } from '../engine/board';
import { Color, GameState } from '../engine/types';

/** A point in board units: 1 unit = one square, origin at the top-left corner. */
export interface Pt {
  x: number;
  y: number;
}

/** Rotate a point 90 degrees counter-clockwise around the board centre, `times` times. */
export function rotatePt(p: Pt, times: number): Pt {
  let { x, y } = p;
  for (let i = 0; i < times; i++) [x, y] = [y, GRID - x];
  return { x, y };
}

export const cellCenter = (color: Color, index: number): Pt => {
  const [r, c] = PATHS[color][index];
  return { x: c + 0.5, y: r + 0.5 };
};

/** Finished (HOME) pieces rest inside the colour's triangle of the centre. */
function centreSpot(color: Color, k: number, n: number): Pt {
  const x = 9.5 + (k - (n - 1) / 2) * 0.32;
  return rotatePt({ x, y: 10.12 }, seatOf(color));
}

/** Centre of the yard where a colour's waiting pieces sit: the corner square beside its arm. */
/** The middle of the 8 x 8 corner square (rows/cols 11-19), so the yard sits on its lotus carving. */
export const YARD_CENTER = 15;
export const yardCenter = (color: Color): Pt => rotatePt({ x: YARD_CENTER, y: YARD_CENTER }, seatOf(color));
export const YARD_RADIUS = 2.15;

/** Waiting (-1) pieces, two by two in the yard. */
function yardSpot(color: Color, k: number): Pt {
  const c = yardCenter(color);
  const dx = k % 2 === 0 ? -0.72 : 0.72;
  const dy = k < 2 ? -0.72 : 0.72;
  return { x: c.x + dx, y: c.y + dy };
}

export interface PieceSpot {
  color: Color;
  piece: number;
  index: number;
  pt: Pt;
  /** Diameter in board units. */
  size: number;
}

const STACK: Record<number, { off: number; size: number }> = {
  1: { off: 0, size: 0.8 },
  2: { off: 0.2, size: 0.6 },
  3: { off: 0.2, size: 0.55 },
  4: { off: 0.2, size: 0.55 },
};

/** Lay out every piece, fanning out pieces that share a square. */
export function layoutPieces(s: GameState): PieceSpot[] {
  const spots: PieceSpot[] = [];
  const byCell = new Map<number, PieceSpot[]>();
  for (const color of Object.keys(s.pieces) as Color[]) {
    const list = s.pieces[color]!;
    const done = list.map((i, k) => (i >= HOME ? k : -1)).filter((k) => k >= 0);
    list.forEach((index, piece) => {
      if (index < 0) {
        spots.push({ color, piece, index, pt: yardSpot(color, piece), size: 1.05 });
      } else if (index >= HOME) {
        spots.push({ color, piece, index, pt: centreSpot(color, done.indexOf(piece), done.length), size: 0.36 });
      } else {
        const spot = { color, piece, index, pt: cellCenter(color, index), size: 0.8 };
        const key = cellKey(PATHS[color][index]);
        byCell.set(key, [...(byCell.get(key) ?? []), spot]);
        spots.push(spot);
      }
    });
  }
  byCell.forEach((group) => {
    const n = group.length;
    if (n === 1) return;
    const { off, size } = STACK[n] ?? { off: 0.27, size: 0.42 };
    const cols = n <= 2 ? 2 : n <= 4 ? 2 : 3;
    group.forEach((spot, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const rows = Math.ceil(n / cols);
      spot.pt = {
        x: spot.pt.x + (col - (cols - 1) / 2) * off * (cols === 3 ? 1 : 2),
        y: spot.pt.y + (rows === 1 ? 0 : (row - (rows - 1) / 2) * off * (cols === 3 ? 1 : 2)),
      };
      spot.size = size;
    });
  });
  return spots;
}
