import { ReactNode, useEffect, useId, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { COWRIE_COUNT, PASA_COUNT, PASA_FACES } from '../engine/dice';
import { DiceKind, Throw } from '../engine/types';
import { theme } from '../theme';

/** Pip positions on a long die face, as fractions of its half-width / half-height. */
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [
    [-0.4, 0],
    [0.4, 0],
  ],
  5: [
    [-0.55, -0.45],
    [-0.55, 0.45],
    [0, 0],
    [0.55, -0.45],
    [0.55, 0.45],
  ],
  6: [
    [-0.55, -0.45],
    [0, -0.45],
    [0.55, -0.45],
    [-0.55, 0.45],
    [0, 0.45],
    [0.55, 0.45],
  ],
};

/**
 * A long die (pasa) drawn as a solid bar: lit top face, shaded front face, darkened rounded ends,
 * carved pips and a soft shadow on the table. `value` 0 draws a blank top.
 */
export function LongDie3D({ value, w }: { value: number; w: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const h = w * 0.46;
  const L = w * 0.92;
  const x0 = (w - L) / 2;
  const top = h * 0.06;
  const T = h * 0.52; // top face height
  const F = h * 0.2; // visible front face height
  const r = T * 0.4;
  const cx = w / 2;
  const cy = top + T / 2;
  const faceW = L - r * 1.4;
  const pipR = value === 1 ? T * 0.17 : T * 0.11;
  return (
    <Svg width={w} height={h}>
      <Defs>
        <LinearGradient id={`top${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF6E2" />
          <Stop offset="0.6" stopColor="#F0D49E" />
          <Stop offset="1" stopColor="#D9AE70" />
        </LinearGradient>
        <LinearGradient id={`front${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#C38E52" />
          <Stop offset="1" stopColor="#7E5026" />
        </LinearGradient>
        <LinearGradient id={`ends${id}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <Stop offset="0.1" stopColor="#000" stopOpacity="0" />
          <Stop offset="0.9" stopColor="#000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </LinearGradient>
        <RadialGradient id={`pip${id}`} cx="40%" cy="30%" r="70%">
          <Stop offset="0" stopColor={value === 1 ? '#4E0906' : '#140802'} />
          <Stop offset="1" stopColor={value === 1 ? '#C93A2C' : '#5C381A'} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={cx} cy={top + T + F + h * 0.07} rx={L * 0.5} ry={h * 0.075} fill="#000" opacity={0.45} />
      <Rect x={x0} y={top + T * 0.5} width={L} height={T * 0.5 + F} rx={r} fill={`url(#front${id})`} />
      <Rect x={x0} y={top + T * 0.5} width={L} height={T * 0.5 + F} rx={r} fill={`url(#ends${id})`} />
      <Path d={`M ${x0 + r} ${top + T + F * 0.5} H ${x0 + L - r}`} stroke="#5E3814" strokeWidth={0.8} opacity={0.45} />
      <Rect x={x0} y={top} width={L} height={T} rx={r} fill={`url(#top${id})`} stroke="#9A6834" strokeWidth={1} />
      <Rect x={x0} y={top} width={L} height={T} rx={r} fill={`url(#ends${id})`} />
      <Rect x={x0 + r * 0.8} y={top + T * 0.1} width={L - r * 1.6} height={T * 0.15} rx={T * 0.075} fill="#FFFFFF" opacity={0.6} />
      {(PIPS[value] ?? []).map(([px, py], i) => {
        const x = cx + (px * faceW) / 2.1;
        const y = cy + (py * T) / 2.4;
        return (
          <G key={i}>
            <Circle cx={x} cy={y + pipR * 0.2} r={pipR * 1.12} fill="#FFFFFF" opacity={0.75} />
            <Circle cx={x} cy={y} r={pipR} fill={`url(#pip${id})`} />
          </G>
        );
      })}
    </Svg>
  );
}

/** A cowrie shell with a glossy dome; mouth up shows the toothed slit. */
export function Cowrie3D({ up, w }: { up: boolean; w: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const h = w * 1.3;
  const cx = w / 2;
  const cy = h * 0.46;
  const rx = w * 0.44;
  const ry = h * 0.41;
  return (
    <Svg width={w} height={h}>
      <Defs>
        <RadialGradient id={`shell${id}`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor={up ? '#FFFBF0' : '#FBEBD0'} />
          <Stop offset="0.55" stopColor={up ? '#EADBB8' : '#D9B47E'} />
          <Stop offset="1" stopColor={up ? '#A88E62' : '#8C6236'} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={cx} cy={h * 0.92} rx={rx * 0.85} ry={h * 0.05} fill="#000" opacity={0.4} />
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#shell${id})`} stroke="#7A5A30" strokeWidth={1} />
      {up ? (
        <>
          <Path
            d={`M ${cx} ${cy - ry * 0.78} Q ${cx + rx * 0.22} ${cy} ${cx} ${cy + ry * 0.78}`}
            stroke="#3B2714"
            strokeWidth={w * 0.09}
            fill="none"
            strokeLinecap="round"
          />
          {[-0.5, -0.25, 0, 0.25, 0.5].map((k) => (
            <Path key={k} d={`M ${cx - rx * 0.32} ${cy + ry * k} H ${cx + rx * 0.38}`} stroke="#6A4C2A" strokeWidth={w * 0.035} strokeLinecap="round" />
          ))}
        </>
      ) : (
        <>
          <Circle cx={cx + rx * 0.25} cy={cy + ry * 0.2} r={w * 0.06} fill="#8A5E30" opacity={0.7} />
          <Circle cx={cx - rx * 0.3} cy={cy + ry * 0.35} r={w * 0.05} fill="#8A5E30" opacity={0.6} />
          <Circle cx={cx - rx * 0.1} cy={cy - ry * 0.05} r={w * 0.04} fill="#8A5E30" opacity={0.5} />
        </>
      )}
      <Ellipse cx={cx - rx * 0.3} cy={cy - ry * 0.45} rx={rx * 0.28} ry={ry * 0.18} fill="#FFFFFF" opacity={0.75} />
    </Svg>
  );
}

/**
 * Tumbles end over end while `rolling`, then settles softly onto the table.
 * `order` staggers the landing so the dice settle one after another.
 */
function Tumble({ rolling, order, tilt, children }: { rolling: boolean; order: number; tilt: number; children: ReactNode }) {
  const spin = useSharedValue(0);
  const lift = useSharedValue(0);
  const turn = useSharedValue(tilt);

  useEffect(() => {
    if (rolling) {
      spin.value = 0;
      spin.value = withRepeat(withTiming(360, { duration: 240 + order * 40, easing: Easing.linear }), -1, false);
      lift.value = withRepeat(
        withSequence(withTiming(-5, { duration: 130, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 130, easing: Easing.in(Easing.quad) })),
        -1,
        false,
      );
      turn.value = withRepeat(withSequence(withTiming(tilt - 7, { duration: 160 }), withTiming(tilt + 7, { duration: 160 })), -1, true);
      return;
    }
    cancelAnimation(spin);
    cancelAnimation(lift);
    cancelAnimation(turn);
    // Land: finish the roll face up, drop with a bounce, settle at a slight angle.
    spin.value = -50;
    spin.value = withDelay(order * 60, withTiming(0, { duration: 260, easing: Easing.out(Easing.cubic) }));
    lift.value = -6;
    lift.value = withDelay(order * 60, withTiming(0, { duration: 220, easing: Easing.out(Easing.quad) }));
    turn.value = withDelay(order * 60, withTiming(tilt, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [rolling, order, tilt, spin, lift, turn]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ perspective: 500 }, { translateY: lift.value }, { rotateZ: `${turn.value}deg` }, { rotateX: `${spin.value}deg` }],
  }));
  return <Animated.View style={anim}>{children}</Animated.View>;
}

interface Props {
  kind: DiceKind;
  lastThrow: Throw | null;
  used: boolean[];
  rolling: boolean;
  selected: number | null;
  /** Dice that can move at least one piece right now. */
  playable: Set<number>;
  onSelect: (i: number) => void;
  /** Width of one long die. */
  dieWidth?: number;
}

const TILTS = [-5, 3, -2, 6, -4, 2, -6];

export function DiceTray({ kind, lastThrow, used, rolling, selected, playable, onSelect, dieWidth = 78 }: Props) {
  const [blur, setBlur] = useState<number[]>([]);

  useEffect(() => {
    if (!rolling) return;
    const n = kind === 'pasa' ? PASA_COUNT : COWRIE_COUNT;
    const id = setInterval(() => setBlur(Array.from({ length: n }, () => Math.floor(Math.random() * 4))), 90);
    return () => clearInterval(id);
  }, [rolling, kind]);

  if (kind === 'pasa') {
    const faces = rolling ? blur.map((b) => PASA_FACES[b]) : ((lastThrow?.faces as number[]) ?? []);
    return (
      <View style={styles.pasaCol}>
        {Array.from({ length: PASA_COUNT }, (_, i) => {
          const value = faces[i];
          const isUsed = !rolling && !!used[i];
          const canPlay = !rolling && playable.has(i);
          const on = selected === i && canPlay;
          return (
            <Pressable
              key={i}
              disabled={!canPlay}
              onPress={() => onSelect(i)}
              accessibilityRole="button"
              accessibilityLabel={value !== undefined ? String(value) : undefined}
              style={[styles.pasaRow, on && styles.selected, { opacity: isUsed ? 0.35 : value === undefined || canPlay || rolling ? 1 : 0.7 }]}
            >
              <Tumble rolling={rolling} order={i} tilt={TILTS[i]}>
                <LongDie3D value={value ?? 0} w={dieWidth} />
              </Tumble>
              <View style={[styles.badge, on && styles.badgeOn, { opacity: value !== undefined && !rolling && !isUsed ? 1 : 0 }]}>
                <Text style={[styles.badgeText, on && { color: theme.ink }]}>{value ?? ''}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    );
  }

  const shells = rolling ? blur.map((b) => b % 2 === 0) : ((lastThrow?.faces as boolean[]) ?? []);
  const value = lastThrow?.values[0];
  const shellW = dieWidth * 0.32;
  return (
    <View style={styles.cowrieWrap}>
      <View style={[styles.cowrieRow, { width: shellW * 4.4 }]}>
        {Array.from({ length: COWRIE_COUNT }, (_, i) => (
          <Tumble key={i} rolling={rolling} order={i} tilt={TILTS[i] * 3}>
            <Cowrie3D up={shells[i] ?? false} w={shellW} />
          </Tumble>
        ))}
      </View>
      <View style={[styles.cowrieValue, { opacity: !rolling && value !== undefined && !used[0] ? 1 : 0.3 }]}>
        <Text style={styles.cowrieValueText}>{rolling || value === undefined ? '·' : value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pasaCol: { gap: 2, alignItems: 'center' },
  pasaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: { borderColor: theme.goldLight, backgroundColor: '#FFE7A022' },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.gold,
    backgroundColor: theme.woodDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOn: { backgroundColor: theme.goldLight },
  badgeText: { color: theme.goldLight, fontSize: 13, fontWeight: '800' },
  cowrieWrap: { alignItems: 'center', justifyContent: 'center', gap: 6 },
  cowrieRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 2 },
  cowrieValue: {
    minWidth: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: theme.goldLight,
    backgroundColor: theme.gold,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  cowrieValueText: { color: theme.ink, fontSize: 20, fontWeight: '800' },
});
