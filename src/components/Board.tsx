import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { GRID, HOME, seatOf } from '../engine/board';
import { Color, GameState, Move } from '../engine/types';
import { useProgress } from '../store/progress';
import { PIECE_COLORS } from '../theme';
import { BoardArt } from './BoardArt';
import { cellCenter, layoutPieces, Pt, rotatePt, YARD_RADIUS, yardCenter } from './boardLayout';
import { Piece } from './Piece';

interface Props {
  game: GameState;
  size: number;
  /** Moves the player may make now (already filtered to the chosen die). */
  moves: Move[];
  onMove: (m: Move) => void;
  stepMs: number;
}

function destination(m: Move): Pt {
  return m.to >= HOME ? rotatePt({ x: 9.5, y: 10.1 }, seatOf(m.color)) : cellCenter(m.color, m.to);
}

/** A carved dish in the corner where a colour's waiting pieces sit; glows on that colour's turn. */
function Yard({ color, unit, active }: { color: Color; unit: number; active: boolean }) {
  const c = yardCenter(color);
  const r = YARD_RADIUS * unit;
  const glow = useSharedValue(0);
  useEffect(() => {
    glow.value = active ? withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), -1, true) : withTiming(0, { duration: 250 });
  }, [active, glow]);
  const anim = useAnimatedStyle(() => ({
    shadowOpacity: 0.35 + glow.value * 0.6,
    borderColor: active ? `rgba(255, 226, 150, ${0.6 + glow.value * 0.4})` : 'rgba(226, 174, 72, 0.55)',
  }));
  const pc = PIECE_COLORS[color];
  return (
    <Animated.View
      style={[
        styles.yard,
        anim,
        {
          left: c.x * unit - r,
          top: c.y * unit - r,
          width: r * 2,
          height: r * 2,
          borderRadius: r,
          backgroundColor: pc.dark + '66',
          shadowColor: pc.light,
          shadowRadius: unit * 0.6,
          borderWidth: Math.max(2, unit * 0.12),
        },
      ]}
    />
  );
}

/** A square a piece may move to: a soft pulsing ring in the piece's colour. */
function Target({ pt, unit, color, onPress }: { pt: Pt; unit: number; color: Color; onPress: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [t]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: 0.82 + t.value * 0.2 }], opacity: 0.6 + t.value * 0.4 }));
  const pc = PIECE_COLORS[color];
  return (
    <Pressable onPress={onPress} hitSlop={unit * 0.2} style={[styles.targetHit, { left: (pt.x - 0.5) * unit, top: (pt.y - 0.5) * unit, width: unit, height: unit }]}>
      <Animated.View
        style={[
          anim,
          { width: unit * 0.92, height: unit * 0.92, borderRadius: unit, borderWidth: 2.5, borderColor: pc.light, backgroundColor: pc.fill + '66' },
        ]}
      />
    </Pressable>
  );
}

export function Board({ game, size, moves, onMove, stepMs }: Props) {
  const unit = size / GRID;
  const themeId = useProgress((p) => p.board);
  const spots = useMemo(() => layoutPieces(game), [game]);
  const byPiece = new Map(moves.map((m) => [`${m.color}:${m.piece}`, m]));
  const targets = new Map<string, { pt: Pt; move: Move }>();
  for (const m of moves) {
    const pt = destination(m);
    const k = `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`;
    if (!targets.has(k)) targets.set(k, { pt, move: m });
  }

  return (
    <View style={{ width: size, height: size }}>
      <BoardArt size={size} themeId={themeId} />
      {(Object.keys(game.pieces) as Color[]).map((color) => (
        <Yard key={color} color={color} unit={unit} active={game.config.players[game.current]?.colors.includes(color) ?? false} />
      ))}
      {[...targets.entries()].map(([k, { pt, move }]) => (
        <Target key={k} pt={pt} unit={unit} color={move.color} onPress={() => onMove(move)} />
      ))}
      {spots.map((spot) => {
        const m = byPiece.get(`${spot.color}:${spot.piece}`);
        return (
          <Piece
            key={`${spot.color}:${spot.piece}`}
            spot={spot}
            unit={unit}
            stepMs={stepMs}
            movable={!!m}
            onPress={m ? () => onMove(m) : undefined}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  yard: { position: 'absolute', shadowOffset: { width: 0, height: 0 }, elevation: 0 },
  targetHit: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
