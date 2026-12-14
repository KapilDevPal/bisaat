/**
 * Vector artwork in the style of a carved wooden game table: lotus motifs, wood panels, gold trim,
 * icons, ribbon and a palace skyline. The trophy, crown and default lotus use the painted images in assets/images.
 */
import { ReactNode, useState } from 'react';
import { Image, LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { IMG } from '../assets';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { theme } from '../theme';

/** A lotus: five petals fanned upward over a curved base. Drawn in a 100 x 80 box. */
export function LotusShape({ x = 0, y = 0, scale = 1, fill = theme.gold, stroke = theme.goldDark, opacity = 1 }: {
  x?: number;
  y?: number;
  scale?: number;
  fill?: string;
  stroke?: string;
  opacity?: number;
}) {
  const petal = (h: number, w: number) => `M0,0 C${-w},${-h * 0.35} ${-w * 0.7},${-h * 0.85} 0,${-h} C${w * 0.7},${-h * 0.85} ${w},${-h * 0.35} 0,0 Z`;
  return (
    <G transform={`translate(${x},${y}) scale(${scale})`} opacity={opacity}>
      {[-64, -32, 32, 64].map((a) => (
        <Path key={a} d={petal(46, 14)} transform={`translate(50,66) rotate(${a})`} fill={fill} stroke={stroke} strokeWidth={2} />
      ))}
      <Path d={petal(58, 16)} transform="translate(50,66)" fill={fill} stroke={stroke} strokeWidth={2} />
      <Path d="M14,66 Q50,86 86,66 Q50,76 14,66 Z" fill={fill} stroke={stroke} strokeWidth={2} />
      <Line x1={50} y1={60} x2={50} y2={22} stroke={stroke} strokeWidth={1.2} opacity={0.6} />
    </G>
  );
}

export function Lotus({ size = 40, fill, stroke, opacity }: { size?: number; fill?: string; stroke?: string; opacity?: number }) {
  if (!fill && !stroke) return <Image source={IMG.lotus} style={{ width: size, height: size * (148 / 164), opacity }} resizeMode="contain" />;
  return (
    <Svg width={size} height={size * 0.8} viewBox="0 0 100 80">
      <LotusShape fill={fill} stroke={stroke} opacity={opacity} />
    </Svg>
  );
}

/** Wood grain lines for a w x h panel. */
function Grain({ w, h, opacity = 0.12 }: { w: number; h: number; opacity?: number }) {
  const lines = [];
  for (let i = 0; i < Math.ceil(h / 9); i++) {
    const y = i * 9 + 3;
    const a = ((i * 37) % 7) - 3;
    lines.push(
      <Path
        key={i}
        d={`M0,${y} C${w * 0.25},${y + a} ${w * 0.5},${y - a} ${w * 0.75},${y + a * 0.6} S${w},${y - a * 0.4} ${w},${y}`}
        stroke="#1C0E05"
        strokeWidth={1}
        fill="none"
        opacity={opacity}
      />,
    );
  }
  return <>{lines}</>;
}

/** A carved wood panel with gold trim. Sizes itself to its content. */
export function WoodPanel({
  children,
  style,
  radius = 16,
  tone = 'wood',
  corners = true,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  tone?: 'wood' | 'dark';
  corners?: boolean;
}) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };
  const top = tone === 'wood' ? theme.woodLight : theme.wood;
  const bottom = tone === 'wood' ? theme.woodDark : '#2A170B';
  return (
    <View style={[{ borderRadius: radius }, style]} onLayout={onLayout}>
      {size.w > 0 && (
        <Svg width={size.w} height={size.h} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={top} />
              <Stop offset="1" stopColor={bottom} />
            </LinearGradient>
            <LinearGradient id="trim" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={theme.goldLight} />
              <Stop offset="0.5" stopColor={theme.gold} />
              <Stop offset="1" stopColor={theme.goldDark} />
            </LinearGradient>
          </Defs>
          <Rect x={1} y={1} width={size.w - 2} height={size.h - 2} rx={radius} fill="url(#wood)" />
          <Grain w={size.w} h={size.h} />
          <Rect x={1.5} y={1.5} width={size.w - 3} height={size.h - 3} rx={radius} fill="none" stroke="url(#trim)" strokeWidth={3} />
          <Rect x={6} y={6} width={size.w - 12} height={size.h - 12} rx={Math.max(4, radius - 5)} fill="none" stroke={theme.goldDark} strokeWidth={1} opacity={0.7} />
          {corners &&
            [
              [10, 10, 0],
              [size.w - 10, 10, 90],
              [size.w - 10, size.h - 10, 180],
              [10, size.h - 10, 270],
            ].map(([x, y, r]) => (
              <Path
                key={r}
                d="M0,14 Q0,0 14,0 M3,10 Q4,4 10,3"
                transform={`translate(${x},${y}) rotate(${r})`}
                stroke={theme.goldLight}
                strokeWidth={1.6}
                fill="none"
                opacity={0.9}
              />
            ))}
        </Svg>
      )}
      {children}
    </View>
  );
}

export type IconName =
  | 'play'
  | 'gear'
  | 'book'
  | 'chart'
  | 'star'
  | 'share'
  | 'globe'
  | 'help'
  | 'sound'
  | 'mute'
  | 'music'
  | 'vibrate'
  | 'close'
  | 'pause'
  | 'home'
  | 'restart'
  | 'trophy'
  | 'back';

/** Simple 24 x 24 line icons. */
export function Icon({ name, size = 22, color = theme.goldLight }: { name: IconName; size?: number; color?: string }) {
  const s = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  let body: ReactNode;
  switch (name) {
    case 'play':
      body = <Path d="M7 4.5 L19 12 L7 19.5 Z" fill={color} />;
      break;
    case 'gear':
      body = (
        <>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <Rect key={a} x={10.5} y={1.5} width={3} height={5} rx={1} fill={color} transform={`rotate(${a} 12 12)`} />
          ))}
          <Circle cx={12} cy={12} r={6.2} fill={color} />
          <Circle cx={12} cy={12} r={2.6} fill={theme.wood} />
        </>
      );
      break;
    case 'book':
      body = (
        <>
          <Path d="M12 6 C9 4 5 4 3 5 V19 C5 18 9 18 12 20 C15 18 19 18 21 19 V5 C19 4 15 4 12 6 Z" fill={color} />
          <Line x1={12} y1={6} x2={12} y2={20} stroke={theme.wood} strokeWidth={1.5} />
        </>
      );
      break;
    case 'chart':
      body = (
        <>
          <Rect x={4} y={12} width={4} height={8} rx={1} fill={color} />
          <Rect x={10} y={6} width={4} height={14} rx={1} fill={color} />
          <Rect x={16} y={9} width={4} height={11} rx={1} fill={color} />
        </>
      );
      break;
    case 'star':
      body = <Path d="M12 2.5 L14.9 8.6 L21.5 9.4 L16.6 13.9 L17.9 20.5 L12 17.2 L6.1 20.5 L7.4 13.9 L2.5 9.4 L9.1 8.6 Z" fill={color} />;
      break;
    case 'help':
      body = (
        <>
          <Path d="M8.6 8.8 A3.5 3.5 0 1 1 13.4 12 C12.5 12.5 12 13.2 12 14.2 V15" {...s} strokeWidth={2.6} />
          <Circle cx={12} cy={19.2} r={1.6} fill={color} />
        </>
      );
      break;
    case 'globe':
      body = (
        <>
          <Circle cx={12} cy={12} r={9} {...s} />
          <Path d="M3 12 H21 M12 3 Q6.5 12 12 21 M12 3 Q17.5 12 12 21 M5 7.5 H19 M5 16.5 H19" {...s} strokeWidth={1.6} />
        </>
      );
      break;
    case 'share':
      body = (
        <>
          <Circle cx={18} cy={5.5} r={3} fill={color} />
          <Circle cx={6} cy={12} r={3} fill={color} />
          <Circle cx={18} cy={18.5} r={3} fill={color} />
          <Line x1={8.6} y1={10.6} x2={15.4} y2={7} {...s} />
          <Line x1={8.6} y1={13.4} x2={15.4} y2={17} {...s} />
        </>
      );
      break;
    case 'sound':
    case 'mute':
      body = (
        <>
          <Path d="M3 9.5 H7 L12.5 5 V19 L7 14.5 H3 Z" fill={color} />
          {name === 'sound' ? (
            <>
              <Path d="M15.5 9 Q17.5 12 15.5 15" {...s} />
              <Path d="M18 6.5 Q21.5 12 18 17.5" {...s} />
            </>
          ) : (
            <>
              <Line x1={16} y1={9} x2={21} y2={15} {...s} />
              <Line x1={21} y1={9} x2={16} y2={15} {...s} />
            </>
          )}
        </>
      );
      break;
    case 'music':
      body = (
        <>
          <Path d="M9 18 V6 L20 4 V16" {...s} />
          <Ellipse cx={6.5} cy={18} rx={3} ry={2.4} fill={color} />
          <Ellipse cx={17.5} cy={16} rx={3} ry={2.4} fill={color} />
        </>
      );
      break;
    case 'vibrate':
      body = (
        <>
          <Rect x={7.5} y={3} width={9} height={18} rx={2} {...s} />
          <Path d="M4 8 L2.5 10 L4 12 L2.5 14 L4 16" {...s} strokeWidth={1.6} />
          <Path d="M20 8 L21.5 10 L20 12 L21.5 14 L20 16" {...s} strokeWidth={1.6} />
        </>
      );
      break;
    case 'close':
      body = (
        <>
          <Line x1={6} y1={6} x2={18} y2={18} {...s} strokeWidth={3} />
          <Line x1={18} y1={6} x2={6} y2={18} {...s} strokeWidth={3} />
        </>
      );
      break;
    case 'pause':
      body = (
        <>
          <Rect x={6} y={5} width={4} height={14} rx={1.2} fill={color} />
          <Rect x={14} y={5} width={4} height={14} rx={1.2} fill={color} />
        </>
      );
      break;
    case 'home':
      body = <Path d="M3 11.5 L12 4 L21 11.5 M5.5 10 V20 H10 V14.5 H14 V20 H18.5 V10" {...s} />;
      break;
    case 'restart':
      body = (
        <>
          <Path d="M19 12 A7 7 0 1 1 16.5 6.6" {...s} />
          <Path d="M17.5 2.5 L17 7 L12.5 6.5" {...s} />
        </>
      );
      break;
    case 'back':
      body = <Path d="M15 4.5 L7.5 12 L15 19.5" {...s} strokeWidth={2.6} />;
      break;
    case 'trophy':
      body = (
        <>
          <Path d="M7 4 H17 V9 A5 5 0 0 1 7 9 Z" fill={color} />
          <Path d="M7 6 H4 V8 A3 3 0 0 0 7 11 M17 6 H20 V8 A3 3 0 0 1 17 11" {...s} strokeWidth={1.6} />
          <Rect x={10.5} y={13.5} width={3} height={3.5} fill={color} />
          <Rect x={7.5} y={17} width={9} height={3} rx={1} fill={color} />
        </>
      );
      break;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
}

/** Gold trophy cup between laurel branches. */
export function Trophy({ size = 140 }: { size?: number }) {
  return <Image source={IMG.trophy} style={{ width: size * 1.6, height: size * 1.6 * (198 / 268) }} resizeMode="contain" />;
}

/** The drawn trophy, kept as a fallback. */
export function TrophyArt({ size = 140 }: { size?: number }) {
  const leaves = (side: 1 | -1) =>
    Array.from({ length: 7 }, (_, i) => {
      const a = (200 - i * 22) * (Math.PI / 180);
      const cx = 60 + side * Math.cos(a) * -40;
      const cy = 62 + Math.sin(a) * -38;
      const rot = side * (i * 22 - 20);
      return <Ellipse key={`${side}-${i}`} cx={cx} cy={cy} rx={5} ry={10} fill="url(#leaf)" transform={`rotate(${rot} ${cx} ${cy})`} />;
    });
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id="cup" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={theme.goldDark} />
          <Stop offset="0.35" stopColor={theme.goldLight} />
          <Stop offset="0.6" stopColor={theme.gold} />
          <Stop offset="1" stopColor={theme.goldDark} />
        </LinearGradient>
        <LinearGradient id="leaf" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={theme.goldLight} />
          <Stop offset="1" stopColor={theme.goldDark} />
        </LinearGradient>
      </Defs>
      {leaves(1)}
      {leaves(-1)}
      <Path d="M34 22 Q24 24 25 36 Q27 48 42 50" stroke="url(#cup)" strokeWidth={5} fill="none" />
      <Path d="M86 22 Q96 24 95 36 Q93 48 78 50" stroke="url(#cup)" strokeWidth={5} fill="none" />
      <Path d="M32 16 H88 V30 Q88 62 60 66 Q32 62 32 30 Z" fill="url(#cup)" stroke={theme.goldDark} strokeWidth={1.5} />
      <Ellipse cx={60} cy={16} rx={28} ry={4} fill={theme.goldLight} stroke={theme.goldDark} strokeWidth={1.2} />
      <Path d="M44 24 Q46 48 58 58" stroke="#FFFFFF" strokeWidth={3} opacity={0.45} fill="none" strokeLinecap="round" />
      <Rect x={55} y={66} width={10} height={14} fill="url(#cup)" />
      <Path d="M44 80 H76 L80 92 H40 Z" fill="url(#cup)" stroke={theme.goldDark} strokeWidth={1.2} />
      <Rect x={36} y={92} width={48} height={8} rx={2} fill={theme.goldDark} />
      <LotusShape x={47} y={26} scale={0.26} fill={theme.ribbon} stroke={theme.ribbonDark} />
    </Svg>
  );
}

/** Red ribbon banner with folded tails. Put the text on top as a normal Text. */
export function RibbonShape({ width, height }: { width: number; height: number }) {
  const w = width;
  const h = height;
  const t = h * 0.55;
  return (
    <Svg width={w} height={h * 1.25} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="rib" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E84A3A" />
          <Stop offset="1" stopColor={theme.ribbonDark} />
        </LinearGradient>
      </Defs>
      <Path d={`M0,${h * 0.35} L${t},${h * 0.35} L${t},${h * 1.2} L0,${h * 1.2} L${t * 0.4},${h * 0.78} Z`} fill={theme.ribbonDark} />
      <Path d={`M${w},${h * 0.35} L${w - t},${h * 0.35} L${w - t},${h * 1.2} L${w},${h * 1.2} L${w - t * 0.4},${h * 0.78} Z`} fill={theme.ribbonDark} />
      <Path
        d={`M${t * 0.6},${h * 0.1} Q${w / 2},${-h * 0.1} ${w - t * 0.6},${h * 0.1} L${w - t * 0.6},${h * 0.95} Q${w / 2},${h * 0.75} ${t * 0.6},${h * 0.95} Z`}
        fill="url(#rib)"
        stroke={theme.goldLight}
        strokeWidth={2}
      />
    </Svg>
  );
}

export function Crown({ size = 28, color }: { size?: number; color?: string }) {
  if (!color) return <Image source={IMG.crown} style={{ width: size, height: size * (138 / 158) }} resizeMode="contain" />;
  return (
    <Svg width={size} height={size * 0.75} viewBox="0 0 40 30">
      <Path d="M3 10 L11 18 L20 4 L29 18 L37 10 L34 26 H6 Z" fill={color} stroke={theme.goldDark} strokeWidth={1.5} strokeLinejoin="round" />
      <Circle cx={20} cy={4} r={2.6} fill={theme.ribbon} />
      <Circle cx={3} cy={10} r={2.2} fill={color} />
      <Circle cx={37} cy={10} r={2.2} fill={color} />
      <Rect x={6} y={22} width={28} height={4} fill={theme.goldDark} />
    </Svg>
  );
}

/** Domes and minarets along the bottom of the screen. */
export function PalaceSkyline({ width, height = 90, color = theme.gold, opacity = 0.22 }: { width: number; height?: number; color?: string; opacity?: number }) {
  const unit = 400;
  const tiles = Math.ceil(width / unit) + 1;
  const d =
    'M0,90 V70 H20 V50 L26,44 L32,50 V70 H50 V60 Q50,48 62,46 Q74,48 74,60 V70 H96 V40 Q96,22 120,14 Q144,22 144,40 V70 H160 V30 L166,18 L172,30 V70 H190 V56 Q190,44 205,40 Q220,44 220,56 V70 H240 V36 Q240,16 268,6 Q296,16 296,36 V70 H312 V52 L318,44 L324,52 V70 H340 V58 Q340,48 352,46 Q364,48 364,58 V70 H400 V90 Z';
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} 90`} preserveAspectRatio="none">
      {Array.from({ length: tiles }, (_, i) => (
        <Path key={i} d={d} transform={`translate(${i * unit},0)`} fill={color} opacity={opacity} />
      ))}
    </Svg>
  );
}

/** Full-screen backdrop: a warm lamp-lit glow over dark wood, with a palace skyline at the foot. */
export function SceneBackground({ width, height }: { width: number; height: number }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="35%" rx="75%" ry="60%">
            <Stop offset="0" stopColor="#5A3418" />
            <Stop offset="0.6" stopColor="#2E1B0E" />
            <Stop offset="1" stopColor="#160C06" />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#glow)" />
        <Grain w={width} h={height} opacity={0.06} />
      </Svg>
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <PalaceSkyline width={width} />
      </View>
    </View>
  );
}
