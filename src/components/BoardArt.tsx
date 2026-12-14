import { memo } from 'react';
import Svg, { Circle, Defs, G, Image as SvgImage, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { IMG } from '../assets';
import { boardTheme } from '../collection';
import { armOf, cellKind, GRID } from '../engine/board';
import { COLORS } from '../engine/types';
import { PIECE_COLORS, theme } from '../theme';
import { rotatePt, YARD_CENTER, YARD_RADIUS } from './boardLayout';

const CROSS = [
  [8, 0],
  [11, 0],
  [11, 8],
  [19, 8],
  [19, 11],
  [11, 11],
  [11, 19],
  [8, 19],
  [8, 11],
  [0, 11],
  [0, 8],
  [8, 8],
];

/**
 * The carved wooden board: gold-trimmed cross of ivory squares, coloured home strips,
 * lotus carvings in the four corners and a lotus medallion at the centre. Drawn once per size.
 */
export const BoardArt = memo(function BoardArt({ size, themeId = 'royal' }: { size: number; themeId?: string }) {
  const u = size / GRID;
  const bt = boardTheme(themeId);
  const pts = (list: number[][]) => list.map(([x, y]) => `${x * u},${y * u}`).join(' ');

  const cells = [];
  for (let r = 0; r < GRID; r++)
    for (let c = 0; c < GRID; c++) {
      const kind = cellKind(r, c);
      if (kind === 'none' || kind === 'center') continue;
      const arm = armOf(r, c);
      const middle = (c === 9 && (r < 8 || r > 10)) || (r === 9 && (c < 8 || c > 10));
      const tip = r === 0 || r === 18 || c === 0 || c === 18;
      const strip = middle && arm && !tip;
      const fill = kind === 'safe' ? theme.safe : strip ? PIECE_COLORS[arm!].tint : (r + c) % 2 ? bt.cell : bt.cellAlt;
      const x = c * u;
      const y = r * u;
      cells.push(
        <G key={`${r}-${c}`}>
          <Rect x={x} y={y} width={u} height={u} fill={fill} stroke={bt.grid} strokeWidth={Math.max(0.6, u * 0.04)} />
          <Path d={`M${x + u * 0.06},${y + u * 0.94} V${y + u * 0.06} H${x + u * 0.94}`} stroke="#FFFFFF" strokeWidth={u * 0.06} opacity={0.4} fill="none" />
          <Path d={`M${x + u * 0.06},${y + u * 0.95} H${x + u * 0.95} V${y + u * 0.06}`} stroke="#5A3A18" strokeWidth={u * 0.05} opacity={0.18} fill="none" />
          {strip && <Rect x={x + u * 0.12} y={y + u * 0.1} width={u * 0.76} height={u * 0.18} rx={u * 0.08} fill="#FFFFFF" opacity={0.25} />}
          {kind === 'safe' && (
            <>
              <Line x1={x + u * 0.2} y1={y + u * 0.2} x2={x + u * 0.8} y2={y + u * 0.8} stroke={theme.ribbonDark} strokeWidth={u * 0.07} />
              <Line x1={x + u * 0.8} y1={y + u * 0.2} x2={x + u * 0.2} y2={y + u * 0.8} stroke={theme.ribbonDark} strokeWidth={u * 0.07} />
              <Circle cx={x + u / 2} cy={y + u / 2} r={u * 0.15} fill={theme.goldLight} stroke={theme.ribbonDark} strokeWidth={u * 0.05} />
            </>
          )}
        </G>,
      );
    }

  // Corner quadrants are 8 x 8 squares of carved wood with a lotus in each.
  // Lotus carvings sit exactly where the yards are, so each dish frames its lotus.
  const corners = [0, 1, 2, 3].map((seat) => rotatePt({ x: YARD_CENTER, y: YARD_CENTER }, seat)).map((p) => [p.x, p.y]);
  const lotusW = YARD_RADIUS * 1.75 * u;
  const lotusH = lotusW * (256 / 288);

  return (
    <Svg width={size} height={size}>
      <Defs>
        <LinearGradient id="frame" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={bt.frame[0]} />
          <Stop offset="0.5" stopColor={bt.frame[1]} />
          <Stop offset="1" stopColor={bt.frame[2]} />
        </LinearGradient>
        <LinearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={theme.goldLight} />
          <Stop offset="0.5" stopColor={theme.gold} />
          <Stop offset="1" stopColor={theme.goldDark} />
        </LinearGradient>
        <RadialGradient id="medal" cx="50%" cy="45%" r="60%">
          <Stop offset="0" stopColor="#8E5528" />
          <Stop offset="1" stopColor="#4A2810" />
        </RadialGradient>
      </Defs>

      {/* Wooden frame */}
      <Rect x={0} y={0} width={size} height={size} rx={u * 0.9} fill="url(#frame)" />
      {Array.from({ length: 24 }, (_, i) => (
        <Path
          key={i}
          d={`M0,${(i + 0.5) * (size / 24)} C${size * 0.3},${(i + 0.2) * (size / 24)} ${size * 0.7},${(i + 0.8) * (size / 24)} ${size},${(i + 0.5) * (size / 24)}`}
          stroke="#1C0E05"
          strokeWidth={0.8}
          opacity={0.12}
          fill="none"
        />
      ))}
      <Rect x={u * 0.12} y={u * 0.12} width={size - u * 0.24} height={size - u * 0.24} rx={u * 0.8} fill="none" stroke="url(#gold)" strokeWidth={u * 0.16} />
      {corners.map(([cx, cy]) => (
        <SvgImage key={`${cx}-${cy}`} href={IMG.boardLotus} x={cx * u - lotusW / 2} y={cy * u - lotusH / 2} width={lotusW} height={lotusH} opacity={0.95} />
      ))}
      {/* Painted gold filigree in each corner of the frame */}
      {[0, 90, 180, 270].map((rot) => (
        <SvgImage
          key={rot}
          href={IMG.boardCorner}
          x={u * 0.3}
          y={u * 0.3}
          width={u * 3.4}
          height={u * 3.4 * (232 / 224)}
          transform={`rotate(${rot} ${size / 2} ${size / 2})`}
        />
      ))}

      {/* The cross */}
      <Polygon points={pts(CROSS)} fill="#000" opacity={0.45} transform={`translate(${u * 0.22},${u * 0.3})`} />
      <Polygon points={pts(CROSS)} fill={bt.cell} />
      {cells}
      <Polygon points={pts(CROSS)} fill="none" stroke="url(#gold)" strokeWidth={u * 0.22} strokeLinejoin="round" />

      {/* Centre: coloured triangles and the lotus medallion */}
      {COLORS.map((color, seat) => {
        const tri = [
          { x: 8, y: 11 },
          { x: 11, y: 11 },
          { x: 9.5, y: 9.5 },
        ].map((p) => rotatePt(p, seat));
        return (
          <Polygon
            key={color}
            points={pts(tri.map((p) => [p.x, p.y]))}
            fill={PIECE_COLORS[color].fill}
            stroke={theme.goldLight}
            strokeWidth={u * 0.06}
          />
        );
      })}
      <Rect x={8 * u} y={8 * u} width={3 * u} height={3 * u} fill="none" stroke="url(#gold)" strokeWidth={u * 0.14} />
      <Circle cx={9.5 * u} cy={9.5 * u + u * 0.08} r={u * 1.05} fill="#000" opacity={0.35} />
      <Circle cx={9.5 * u} cy={9.5 * u} r={u * 1.02} fill="url(#medal)" />
      <SvgImage href={IMG.boardMedallion} x={8.55 * u} y={8.55 * u} width={u * 1.9} height={u * 1.9} />
      <Circle cx={9.5 * u} cy={9.5 * u} r={u * 0.98} fill="none" stroke="url(#gold)" strokeWidth={u * 0.14} />
    </Svg>
  );
});
