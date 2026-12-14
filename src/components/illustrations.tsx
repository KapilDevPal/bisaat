import { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AVATAR_IMG, BUTTON_IMG, MODE_IMG } from '../assets';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { playSound } from '../audio/feedback';
import { AvatarDef } from '../collection';
import { theme } from '../theme';
import { Icon, IconName, LotusShape } from './art';

/** A cartoon portrait in a coloured ring. */
export function Avatar({ def, size = 48, ring = theme.gold, glow = false }: { def: AvatarDef; size?: number; ring?: string; glow?: boolean }) {
  const { skin, hair, style, cloth } = def;
  const img = AVATAR_IMG[def.id];
  if (img) {
    return (
      <View style={[{ width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(2, size * 0.05), borderColor: ring, overflow: 'hidden', backgroundColor: '#D9A15A' }, glow && styles.glow]}>
        <Image source={img} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      </View>
    );
  }
  return (
    <View style={glow ? [styles.glow, { borderRadius: size }] : undefined}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <ClipPath id="clip">
            <Circle cx={50} cy={50} r={42} />
          </ClipPath>
          <RadialGradient id="bgav" cx="50%" cy="40%" r="60%">
            <Stop offset="0" stopColor="#FFE7B0" />
            <Stop offset="1" stopColor="#D9A15A" />
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={50} r={48} fill={ring} />
        <Circle cx={50} cy={50} r={42} fill="url(#bgav)" />
        <G clipPath="url(#clip)">
          {(style === 'long' || style === 'tiara') && <Path d="M24 50 Q22 20 50 16 Q78 20 76 50 L80 92 H20 Z" fill={hair} />}
          <Path d="M18 100 Q20 76 50 72 Q80 76 82 100 Z" fill={cloth} />
          <Path d="M40 66 H60 V76 Q50 82 40 76 Z" fill={skin} />
          <Ellipse cx={50} cy={48} rx={19} ry={22} fill={skin} />
          <Ellipse cx={31} cy={50} rx={3.5} ry={5} fill={skin} />
          <Ellipse cx={69} cy={50} rx={3.5} ry={5} fill={skin} />
          {style === 'short' && <Path d="M30 44 Q28 22 50 22 Q72 22 70 44 Q64 32 50 31 Q38 31 30 44 Z" fill={hair} />}
          {style === 'bun' && (
            <>
              <Circle cx={50} cy={20} r={9} fill={hair} />
              <Path d="M30 46 Q28 24 50 24 Q72 24 70 46 Q62 33 50 33 Q38 33 30 46 Z" fill={hair} />
            </>
          )}
          {(style === 'long' || style === 'tiara') && <Path d="M31 44 Q32 25 50 26 Q68 25 69 44 Q60 33 50 34 Q40 33 31 44 Z" fill={hair} />}
          {style === 'turban' && (
            <>
              <Path d="M28 42 Q26 18 50 16 Q74 18 72 42 Q60 34 50 34 Q40 34 28 42 Z" fill="#E8B321" />
              <Path d="M30 36 Q50 22 70 36" stroke="#C0281F" strokeWidth={3} fill="none" />
              <Circle cx={50} cy={27} r={4} fill="#C0281F" stroke="#F8DA8E" strokeWidth={1.5} />
            </>
          )}
          {style === 'crown' && (
            <>
              <Path d="M30 44 Q28 26 50 26 Q72 26 70 44 Q62 34 50 34 Q38 34 30 44 Z" fill={hair} />
              <Path d="M32 30 L36 16 L43 25 L50 12 L57 25 L64 16 L68 30 Z" fill="#E2AE48" stroke="#9C6B22" strokeWidth={1.5} />
              <Circle cx={50} cy={22} r={2.5} fill="#C0281F" />
            </>
          )}
          {style === 'tiara' && <Path d="M36 30 Q50 20 64 30 L60 26 L55 28 L50 22 L45 28 L40 26 Z" fill="#E2AE48" stroke="#9C6B22" strokeWidth={1} />}
          <Path d="M39 44 Q43 41 47 44" stroke={hair} strokeWidth={2} fill="none" strokeLinecap="round" />
          <Path d="M53 44 Q57 41 61 44" stroke={hair} strokeWidth={2} fill="none" strokeLinecap="round" />
          <Ellipse cx={43} cy={49} rx={2.6} ry={3.2} fill="#2A1608" />
          <Ellipse cx={57} cy={49} rx={2.6} ry={3.2} fill="#2A1608" />
          <Circle cx={44} cy={48} r={0.9} fill="#fff" />
          <Circle cx={58} cy={48} r={0.9} fill="#fff" />
          {def.bindi && <Circle cx={50} cy={40} r={1.8} fill="#C0281F" />}
          {def.beard && <Path d="M34 54 Q36 72 50 74 Q64 72 66 54 Q62 64 50 64 Q38 64 34 54 Z" fill={hair} />}
          <Path d="M44 59 Q50 64 56 59" stroke="#8E3A22" strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <Ellipse cx={39} cy={56} rx={3.5} ry={2} fill="#E5735C" opacity={0.35} />
          <Ellipse cx={61} cy={56} rx={3.5} ry={2} fill="#E5735C" opacity={0.35} />
        </G>
        <Circle cx={50} cy={50} r={45} fill="none" stroke="#FFF4D2" strokeWidth={2} opacity={0.6} />
      </Svg>
    </View>
  );
}

/** Points of a five-pointed star centred on (cx, cy), for SVG `Polygon`. */
function star(cx: number, cy: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const rad = i % 2 ? r * 0.38 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
}

/** Flags for the language picker. */
export function Flag({ code, width = 64 }: { code: string; width?: number }) {
  const h = width * 0.66;
  const body = (() => {
    switch (code) {
      case 'en':
        return (
          <>
            <Rect width={60} height={40} fill="#1F3B8C" />
            <Path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth={8} />
            <Path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" strokeWidth={3} />
            <Path d="M30 0 V40 M0 20 H60" stroke="#fff" strokeWidth={12} />
            <Path d="M30 0 V40 M0 20 H60" stroke="#C8102E" strokeWidth={7} />
          </>
        );
      case 'hi':
        return (
          <>
            <Rect width={60} height={13.4} fill="#FF9933" />
            <Rect y={13.3} width={60} height={13.4} fill="#fff" />
            <Rect y={26.6} width={60} height={13.4} fill="#138808" />
            <Circle cx={30} cy={20} r={5} fill="none" stroke="#000080" strokeWidth={1.2} />
            {Array.from({ length: 12 }, (_, i) => (
              <Line key={i} x1={30} y1={20} x2={30 + 5 * Math.cos((i * Math.PI) / 6)} y2={20 + 5 * Math.sin((i * Math.PI) / 6)} stroke="#000080" strokeWidth={0.6} />
            ))}
          </>
        );
      case 'es':
        return (
          <>
            <Rect width={60} height={40} fill="#AA151B" />
            <Rect y={10} width={60} height={20} fill="#F1BF00" />
            <Rect x={14} y={15} width={7} height={10} rx={1} fill="#AA151B" opacity={0.8} />
          </>
        );
      case 'fr':
        return (
          <>
            <Rect width={20} height={40} fill="#0055A4" />
            <Rect x={20} width={20} height={40} fill="#fff" />
            <Rect x={40} width={20} height={40} fill="#EF4135" />
          </>
        );
      case 'pt':
        return (
          <>
            <Rect width={60} height={40} fill="#009C3B" />
            <Polygon points="30,5 55,20 30,35 5,20" fill="#FFDF00" />
            <Circle cx={30} cy={20} r={8.5} fill="#002776" />
            <Path d="M22 18 Q30 15 38 21" stroke="#fff" strokeWidth={1.5} fill="none" />
          </>
        );
      case 'de':
        return (
          <>
            <Rect width={60} height={13.4} fill="#000" />
            <Rect y={13.3} width={60} height={13.4} fill="#DD0000" />
            <Rect y={26.6} width={60} height={13.4} fill="#FFCE00" />
          </>
        );
      case 'ja':
        return (
          <>
            <Rect width={60} height={40} fill="#fff" />
            <Circle cx={30} cy={20} r={11} fill="#BC002D" />
          </>
        );
      case 'it':
        return (
          <>
            <Rect width={20} height={40} fill="#009246" />
            <Rect x={20} width={20} height={40} fill="#fff" />
            <Rect x={40} width={20} height={40} fill="#CE2B37" />
          </>
        );
      case 'ru':
        return (
          <>
            <Rect width={60} height={13.4} fill="#fff" />
            <Rect y={13.3} width={60} height={13.4} fill="#0039A6" />
            <Rect y={26.6} width={60} height={13.4} fill="#D52B1E" />
          </>
        );
      case 'pl':
        return (
          <>
            <Rect width={60} height={20} fill="#fff" />
            <Rect y={20} width={60} height={20} fill="#DC143C" />
          </>
        );
      case 'id':
        return (
          <>
            <Rect width={60} height={20} fill="#CE1126" />
            <Rect y={20} width={60} height={20} fill="#fff" />
          </>
        );
      case 'tr':
        return (
          <>
            <Rect width={60} height={40} fill="#E30A17" />
            <Circle cx={23} cy={20} r={10} fill="#fff" />
            <Circle cx={25.5} cy={20} r={8} fill="#E30A17" />
            <Polygon points={star(37, 20, 5)} fill="#fff" />
          </>
        );
      case 'zh':
        return (
          <>
            <Rect width={60} height={40} fill="#DE2910" />
            <Polygon points={star(11, 11, 6)} fill="#FFDE00" />
            {[
              [21, 4],
              [24, 8],
              [24, 13],
              [21, 17],
            ].map(([x, y]) => (
              <Polygon key={`${x}-${y}`} points={star(x, y, 2)} fill="#FFDE00" />
            ))}
          </>
        );
      case 'ko':
        return (
          <>
            <Rect width={60} height={40} fill="#fff" />
            <Path d="M22 20 A8 8 0 0 1 38 20 A4 4 0 0 1 30 20 A4 4 0 0 0 22 20 Z" fill="#CD2E3A" />
            <Path d="M22 20 A8 8 0 0 0 38 20 A4 4 0 0 0 30 20 A4 4 0 0 1 22 20 Z" fill="#0047A0" />
            {[
              [10, 8, -34],
              [50, 8, 34],
              [10, 32, 34],
              [50, 32, -34],
            ].map(([x, y, r]) => (
              <G key={`${x}-${y}`} transform={`rotate(${r} ${x} ${y})`}>
                {[-3, 0, 3].map((d) => (
                  <Rect key={d} x={x - 5} y={y + d - 0.9} width={10} height={1.8} fill="#000" />
                ))}
              </G>
            ))}
          </>
        );
      case 'th':
        return (
          <>
            <Rect width={60} height={40} fill="#A51931" />
            <Rect y={6.6} width={60} height={26.8} fill="#F4F5F8" />
            <Rect y={13.3} width={60} height={13.4} fill="#2D2A4A" />
          </>
        );
      case 'vi':
        return (
          <>
            <Rect width={60} height={40} fill="#DA251D" />
            <Polygon points={star(30, 20, 10)} fill="#FFFF00" />
          </>
        );
      default:
        return (
          <>
            <Rect width={60} height={40} fill={theme.wood} />
            <Circle cx={30} cy={20} r={12} fill="none" stroke={theme.goldLight} strokeWidth={2} />
            <Ellipse cx={30} cy={20} rx={5} ry={12} fill="none" stroke={theme.goldLight} strokeWidth={1.5} />
            <Line x1={18} y1={20} x2={42} y2={20} stroke={theme.goldLight} strokeWidth={1.5} />
          </>
        );
    }
  })();
  return (
    <Svg width={width} height={h} viewBox="0 0 60 40">
      <Defs>
        <ClipPath id="flag">
          <Rect width={60} height={40} rx={3} />
        </ClipPath>
        <LinearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fff" stopOpacity={0.35} />
          <Stop offset="0.5" stopColor="#fff" stopOpacity={0} />
          <Stop offset="1" stopColor="#000" stopOpacity={0.15} />
        </LinearGradient>
      </Defs>
      <G clipPath="url(#flag)">
        {body}
        <Rect width={60} height={40} fill="url(#sheen)" />
      </G>
      <Rect x={0.75} y={0.75} width={58.5} height={38.5} rx={3} fill="none" stroke={theme.gold} strokeWidth={1.5} />
    </Svg>
  );
}

/** A brass oil lamp with a flickering flame. */
export function Diya({ size = 54 }: { size?: number }) {
  const flicker = useSharedValue(1);
  useEffect(() => {
    flicker.value = withRepeat(
      withSequence(withTiming(1.12, { duration: 180 }), withTiming(0.92, { duration: 240 }), withTiming(1.05, { duration: 200 })),
      -1,
      true,
    );
  }, [flicker]);
  const flame = useAnimatedStyle(() => ({ transform: [{ scaleY: flicker.value }, { scaleX: 2 - flicker.value }] }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Animated.View style={[{ position: 'absolute', top: 0, width: size * 0.4, height: size * 0.5, transformOrigin: 'bottom' }, flame]}>
        <Svg width="100%" height="100%" viewBox="0 0 20 30">
          <Defs>
            <RadialGradient id="flame" cx="50%" cy="70%" r="60%">
              <Stop offset="0" stopColor="#FFFBE0" />
              <Stop offset="0.5" stopColor="#FFC93C" />
              <Stop offset="1" stopColor="#F06A1D" stopOpacity={0.9} />
            </RadialGradient>
          </Defs>
          <Path d="M10 1 Q19 16 14 25 Q10 30 6 25 Q1 16 10 1 Z" fill="url(#flame)" />
        </Svg>
      </Animated.View>
      <Svg width={size} height={size * 0.55} viewBox="0 0 60 33">
        <Defs>
          <LinearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.goldLight} />
            <Stop offset="1" stopColor={theme.goldDark} />
          </LinearGradient>
        </Defs>
        <Ellipse cx={30} cy={6} rx={22} ry={5} fill="#5A3519" />
        <Path d="M8 6 Q12 22 30 22 Q48 22 52 6 Z" fill="url(#brass)" />
        <Path d="M50 6 Q58 2 58 8 Q55 9 52 9" fill="url(#brass)" />
        <Rect x={24} y={21} width={12} height={5} fill={theme.goldDark} />
        <Ellipse cx={30} cy={28} rx={14} ry={4} fill="url(#brass)" />
      </Svg>
    </View>
  );
}

export function Coin({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <RadialGradient id="coin" cx="40%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#FFF2B0" />
          <Stop offset="0.6" stopColor={theme.gold} />
          <Stop offset="1" stopColor={theme.goldDark} />
        </RadialGradient>
      </Defs>
      <Circle cx={12} cy={12} r={11} fill="url(#coin)" stroke={theme.goldDark} strokeWidth={1} />
      <Circle cx={12} cy={12} r={7.5} fill="none" stroke={theme.goldDark} strokeWidth={0.8} opacity={0.7} />
      <LotusShape x={6.5} y={7} scale={0.11} fill={theme.goldDark} stroke={theme.goldDark} />
    </Svg>
  );
}

export type ModeArt = 'board' | 'stopwatch' | 'robot' | 'people' | 'shield' | 'star';

/** Pictures for the game-mode tiles. */
export function ModePicture({ kind, size = 56 }: { kind: ModeArt; size?: number }) {
  return <Image source={MODE_IMG[kind]} style={{ width: size * 1.6, height: size * 1.1 }} resizeMode="contain" />;
}

/** Round carved button with an icon, as in the corners of the screens. */
export function RoundButton({
  icon,
  onPress,
  size = 44,
  label,
  active = true,
}: {
  icon: IconName;
  onPress: () => void;
  size?: number;
  label: string;
  active?: boolean;
}) {
  const img = BUTTON_IMG[icon];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={() => {
        playSound('tap');
        onPress();
      }}
      style={({ pressed }) => [
        img ? styles.roundImg : styles.round,
        { width: size, height: size, borderRadius: size / 2, opacity: active ? 1 : 0.55 },
        pressed && { transform: [{ scale: 0.92 }] },
      ]}
    >
      {img ? (
        <>
          <Image source={img} style={{ width: size * 1.12, height: size * 1.12 }} resizeMode="contain" />
          {icon === 'mute' && <View style={[styles.slash, { width: size * 0.8, height: Math.max(3, size * 0.08) }]} />}
        </>
      ) : (
        <Icon name={icon} size={size * 0.5} />
      )}
    </Pressable>
  );
}

/** A wooden title plaque with gold scrollwork, used for screen headers. */
export function Plaque({ title, style, size = 'md' }: { title: string; style?: ViewStyle; size?: 'md' | 'lg' }) {
  return (
    <View style={[styles.plaqueRow, style]}>
      <Svg width={18} height={22} viewBox="0 0 18 22">
        <Path d="M18 11 L4 2 Q0 11 4 20 Z" fill={theme.goldDark} />
        <Path d="M18 11 L7 5 Q4 11 7 17 Z" fill={theme.gold} />
      </Svg>
      <View style={[styles.plaque, size === 'lg' && { paddingVertical: 10, paddingHorizontal: 30 }]}>
        <Text style={[styles.plaqueText, size === 'lg' && { fontSize: 24 }]} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <Svg width={18} height={22} viewBox="0 0 18 22">
        <Path d="M0 11 L14 2 Q18 11 14 20 Z" fill={theme.goldDark} />
        <Path d="M0 11 L11 5 Q14 11 11 17 Z" fill={theme.gold} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { shadowColor: '#FFD36B', shadowOpacity: 1, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 10 },
  roundImg: { alignItems: 'center', justifyContent: 'center' },
  slash: { position: 'absolute', backgroundColor: theme.ribbon, borderRadius: 3, transform: [{ rotate: '-45deg' }] },
  round: {
    backgroundColor: theme.wood,
    borderWidth: 2.5,
    borderColor: theme.gold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  plaqueRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center' },
  plaque: {
    backgroundColor: theme.woodDark,
    borderWidth: 2,
    borderColor: theme.gold,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 22,
    marginHorizontal: -2,
  },
  plaqueText: { color: theme.goldLight, fontSize: 19, fontFamily: theme.serif, fontWeight: '700' },
});
