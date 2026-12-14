import { Image, StyleSheet, Text, View } from 'react-native';
import { IMG } from '../assets';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { theme } from '../theme';
import { Lotus } from './art';

/** A wooden long die (pasa) lying at an angle, for decoration. */
export function LongDieArt({ width = 120, rotate = -25, pips = [5, 2] }: { width?: number; rotate?: number; pips?: number[] }) {
  const h = width * 0.26;
  return (
    <Svg width={width} height={width} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id="dieWood" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F6DEAE" />
          <Stop offset="0.5" stopColor="#E3BE82" />
          <Stop offset="1" stopColor="#B88A4E" />
        </LinearGradient>
      </Defs>
      <G transform={`rotate(${rotate} 60 60)`}>
        <Rect x={6} y={60 - h / 2 + 4} width={108} height={h} rx={8} fill="#000" opacity={0.3} />
        <Rect x={4} y={60 - h / 2} width={108} height={h} rx={8} fill="url(#dieWood)" stroke="#8A6234" strokeWidth={1.5} />
        <Rect x={8} y={60 - h / 2 + 3} width={100} height={h * 0.22} rx={4} fill="#fff" opacity={0.35} />
        {pips.map((n, side) =>
          Array.from({ length: n }, (_, i) => (
            <Circle key={`${side}-${i}`} cx={side === 0 ? 22 + i * 7 : 80 + i * 8} cy={60 + (i % 2 ? 4 : -4)} r={3} fill="#3A220E" />
          )),
        )}
      </G>
    </Svg>
  );
}

/** Sunset over a palace, a stone pillar and a terrace floor: the home screen backdrop. */
export function PalaceScene({ width, height }: { width: number; height: number }) {
  const w = width;
  const h = height;
  const ground = h * 0.7;
  const palace = (x: number, base: number, s: number, fill: string) => (
    <G transform={`translate(${x},${base}) scale(${s})`}>
      <Path
        d="M-120,0 V-60 H-100 V-90 Q-100,-110 -85,-118 Q-70,-110 -70,-90 V-60 H-40 V-110 Q-40,-150 0,-175 Q40,-150 40,-110 V-60 H70 V-90 Q70,-110 85,-118 Q100,-110 100,-90 V-60 H120 V0 Z"
        fill={fill}
      />
      <Path d="M-4,-175 V-195 L0,-200 L4,-195 V-175 Z" fill={fill} />
      {[-90, -55, -20, 20, 55, 90].map((cx) => (
        <Path key={cx} d={`M${cx - 6},-12 V-30 Q${cx},-40 ${cx + 6},-30 V-12 Z`} fill="#F7C46B" opacity={0.55} />
      ))}
    </G>
  );
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#3B2A5C" />
          <Stop offset="0.35" stopColor="#B4527A" />
          <Stop offset="0.7" stopColor="#F0955A" />
          <Stop offset="1" stopColor="#FBD38A" />
        </LinearGradient>
        <RadialGradient id="sun" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFF3C4" />
          <Stop offset="0.4" stopColor="#FFD27A" stopOpacity={0.8} />
          <Stop offset="1" stopColor="#FFB060" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#9A5A36" />
          <Stop offset="1" stopColor="#4A2414" />
        </LinearGradient>
        <LinearGradient id="pillar" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#6E4A2E" />
          <Stop offset="0.45" stopColor="#C8A074" />
          <Stop offset="1" stopColor="#5A3A22" />
        </LinearGradient>
      </Defs>
      <Rect width={w} height={ground} fill="url(#sky)" />
      <Circle cx={w * 0.62} cy={ground * 0.72} r={h * 0.35} fill="url(#sun)" />
      {palace(w * 0.2, ground, h / 520, '#7A3E55')}
      {palace(w * 0.42, ground, h / 700, '#8C4A5E')}
      {palace(w * 0.78, ground, h / 330, '#5A2A36')}
      <Ellipse cx={w * 0.95} cy={ground - h * 0.08} rx={w * 0.08} ry={h * 0.16} fill="#2E3A1E" />
      <Ellipse cx={w * 0.06} cy={ground - h * 0.1} rx={w * 0.06} ry={h * 0.14} fill="#2E3A1E" />
      <Rect y={ground} width={w} height={h - ground} fill="url(#floor)" />
      {Array.from({ length: 8 }, (_, i) => (
        <Path key={i} d={`M${(i / 8) * w * 1.6 - w * 0.3},${h} L${w / 2},${ground}`} stroke="#2A140A" strokeWidth={1} opacity={0.25} />
      ))}
      <Rect x={w * 0.03} y={0} width={w * 0.07} height={h} fill="url(#pillar)" />
      <Rect x={w * 0.015} y={h * 0.08} width={w * 0.1} height={h * 0.04} fill="#5A3A22" />
      <Rect x={w * 0.015} y={h * 0.88} width={w * 0.1} height={h * 0.06} fill="#5A3A22" />
      <Rect width={w} height={h} fill="#000" opacity={0.12} />
    </Svg>
  );
}

/** The game's title plaque: lotus crest, "Chausar" in gold and the tagline on a ribbon. */
const LOGO_RATIO = 187 / 262;
const PAINTED_TITLE = 'Chausar';
const PAINTED_TAGLINE = 'Ancient Indian Board Game';

export function Logo({ title, tagline, scale = 1 }: { title: string; tagline: string; scale?: number }) {
  // The painted logo has the English title and tagline baked in; other languages keep the drawn plaque.
  if (title === PAINTED_TITLE && tagline === PAINTED_TAGLINE) {
    return <Image source={IMG.logo} style={{ width: 250 * scale, height: 250 * scale * LOGO_RATIO }} resizeMode="contain" accessibilityLabel={`${title}. ${tagline}`} />;
  }
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ marginBottom: -12 * scale, zIndex: 2 }}>
        <Lotus size={44 * scale} fill={theme.gold} stroke={theme.goldDark} />
      </View>
      <View style={[styles.plaque, { paddingHorizontal: 26 * scale, paddingTop: 8 * scale, paddingBottom: 4 * scale }]}>
        <Text style={[styles.title, { fontSize: 46 * scale }]}>{title}</Text>
      </View>
      <View style={[styles.tagline, { marginTop: -8 * scale }]}>
        <Text style={[styles.taglineText, { fontSize: 13 * scale }]}>{tagline}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plaque: {
    backgroundColor: theme.woodDark,
    borderWidth: 3,
    borderColor: theme.gold,
    borderRadius: 22,
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  title: {
    color: theme.goldLight,
    fontFamily: theme.serif,
    fontWeight: '800',
    letterSpacing: 1,
    textShadowColor: '#7A4A10',
    textShadowRadius: 1,
    textShadowOffset: { width: 2, height: 2 },
  },
  tagline: {
    backgroundColor: theme.ribbon,
    borderColor: theme.goldLight,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 3,
  },
  taglineText: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700' },
});
