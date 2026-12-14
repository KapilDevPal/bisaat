import { useEffect, useRef } from 'react';
import { Image, Pressable, StyleSheet } from 'react-native';
import { PIECE_IMG } from '../assets';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { HOME, walkIndices } from '../engine/board';
import { theme } from '../theme';
import { cellCenter, PieceSpot } from './boardLayout';

interface Props {
  spot: PieceSpot;
  unit: number;
  stepMs: number;
  movable: boolean;
  onPress?: () => void;
}

/** A gotī: walks square by square when it advances, slides back when captured, pulses when it can move. */
export function Piece({ spot, unit, stepMs, movable, onPress }: Props) {
  const { color, index, pt, size } = spot;
  const x = useSharedValue(pt.x * unit);
  const y = useSharedValue(pt.y * unit);
  const d = useSharedValue(size * unit);
  const lift = useSharedValue(1);
  const pulse = useSharedValue(0);
  const prev = useRef(index);

  useEffect(() => {
    const from = prev.current;
    prev.current = index;
    const tx = pt.x * unit;
    const ty = pt.y * unit;
    d.value = withTiming(size * unit, { duration: 200 });
    const walk = walkIndices(from, index);
    if (walk.length > 0) {
      const xs = [];
      const ys = [];
      for (const i of walk.slice(0, -1)) {
        if (i >= HOME) break;
        const c = cellCenter(color, i);
        xs.push(withTiming(c.x * unit, { duration: stepMs, easing: Easing.out(Easing.quad) }));
        ys.push(withTiming(c.y * unit, { duration: stepMs, easing: Easing.out(Easing.quad) }));
      }
      xs.push(withTiming(tx, { duration: stepMs }));
      ys.push(withTiming(ty, { duration: stepMs }));
      x.value = withSequence(...(xs as [number, ...number[]]));
      y.value = withSequence(...(ys as [number, ...number[]]));
      lift.value = withSequence(
        withTiming(1.25, { duration: 100 }),
        withDelay(Math.max(0, xs.length * stepMs - 100), withTiming(1, { duration: 150 })),
      );
    } else {
      const duration = index < from ? 500 : index === from ? 200 : stepMs * 3;
      x.value = withTiming(tx, { duration, easing: Easing.inOut(Easing.cubic) });
      y.value = withTiming(ty, { duration, easing: Easing.inOut(Easing.cubic) });
    }
  }, [index, pt.x, pt.y, size, unit, stepMs, color, x, y, d, lift]);

  useEffect(() => {
    if (movable) pulse.value = withRepeat(withTiming(1, { duration: 1000 }), -1, true);
    else {
      cancelAnimation(pulse);
      pulse.value = withTiming(0, { duration: 150 });
    }
  }, [movable, pulse]);

  const box = useAnimatedStyle(() => {
    const s = d.value * 1.7;
    return {
      width: s,
      height: s,
      transform: [{ translateX: x.value - s / 2 }, { translateY: y.value - s / 2 }, { scale: lift.value }],
    };
  });
  const ring = useAnimatedStyle(() => ({
    width: d.value * 1.45,
    height: d.value * 1.45,
    borderRadius: d.value,
    opacity: 0.35 + pulse.value * 0.65,
    transform: [{ scale: 0.96 + pulse.value * 0.06 }],
  }));
  const body = useAnimatedStyle(() => ({ width: d.value, height: d.value, borderRadius: d.value / 2 }));
  return (
    <Animated.View style={[styles.box, box, { zIndex: movable ? 3 : 1, pointerEvents: movable ? 'box-none' : 'none' }]}>
      {movable && <Animated.View style={[styles.ring, ring, { pointerEvents: 'none' }]} />}
      <Pressable onPress={onPress} disabled={!movable} hitSlop={unit * 0.4} style={styles.center}>
        <Animated.View style={[styles.body, body]}>
          <Image source={PIECE_IMG[color]} style={styles.img} resizeMode="contain" />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', left: 0, top: 0, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderWidth: 2.5, borderColor: theme.goldLight },
  body: { alignItems: 'center', justifyContent: 'center' },
  img: { width: '118%', height: '118%' },
});
