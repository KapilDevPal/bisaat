import { router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { IMG, PIECE_IMG } from '../assets';
import { playSound } from '../audio/feedback';
import { WoodPanel } from '../components/art';
import { BoardArt } from '../components/BoardArt';
import { cellCenter, Pt, rotatePt, YARD_RADIUS, yardCenter } from '../components/boardLayout';
import { Cowrie3D, LongDie3D } from '../components/DiceTray';
import { Screen } from '../components/Screen';
import { Button } from '../components/ui';
import { GRID, HOME, isSafeCell, PATHS } from '../engine/board';
import { Color } from '../engine/types';
import { useProgress } from '../store/progress';
import { useSettings } from '../store/settings';
import { PIECE_COLORS, theme } from '../theme';

/** A keyframe: be at `pt` at time `at` (ms from the start of the loop). */
type Frame = { pt: Pt; at: number };

const homeSpot = (color: Color): Pt => rotatePt({ x: 9.5, y: 10.12 }, ['red', 'green', 'yellow', 'blue'].indexOf(color));
const yardSlot = (color: Color, k: number): Pt => {
  const c = yardCenter(color);
  return { x: c.x + (k % 2 ? 0.72 : -0.72), y: c.y + (k < 2 ? -0.72 : 0.72) };
};

/** Loops a piece through keyframes forever. */
function Walker({ color, frames, period, unit }: { color: Color; frames: Frame[]; period: number; unit: number }) {
  const x = useSharedValue(frames[0].pt.x * unit);
  const y = useSharedValue(frames[0].pt.y * unit);
  useEffect(() => {
    const track = (axis: 'x' | 'y') => {
      const parts = [withTiming(frames[0].pt[axis] * unit, { duration: 0 })];
      for (let i = 1; i < frames.length; i++) {
        parts.push(withTiming(frames[i].pt[axis] * unit, { duration: frames[i].at - frames[i - 1].at, easing: Easing.out(Easing.quad) }));
      }
      parts.push(withTiming(frames[frames.length - 1].pt[axis] * unit, { duration: Math.max(0, period - frames[frames.length - 1].at) }));
      return withRepeat(withSequence(...(parts as [number, ...number[]])), -1, false);
    };
    x.value = track('x');
    y.value = track('y');
  }, [frames, period, unit, x, y]);
  const size = unit * 1.05;
  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: x.value - size / 2 }, { translateY: y.value - size / 2 }] }));
  return <Animated.Image source={PIECE_IMG[color]} style={[styles.piece, { width: size, height: size }, anim]} />;
}

/** Static pieces resting in a yard. */
function YardPieces({ color, unit, count }: { color: Color; unit: number; count: number }) {
  const c = yardCenter(color);
  const r = YARD_RADIUS * unit;
  return (
    <>
      <View style={[styles.yard, { left: c.x * unit - r, top: c.y * unit - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: PIECE_COLORS[color].dark + '66' }]} />
      {Array.from({ length: count }, (_, k) => {
        const p = yardSlot(color, 4 - count + k);
        return <Image key={k} source={PIECE_IMG[color]} style={[styles.piece, { width: unit * 1.05, height: unit * 1.05, left: (p.x - 0.52) * unit, top: (p.y - 0.52) * unit }]} />;
      })}
    </>
  );
}

/** First non-safe square at or after `from` on red's path, so the capture example is legal. */
const openSquare = (from: number) => {
  for (let i = from; i < 70; i++) if (!isSafeCell(PATHS.red[i])) return i;
  return from;
};

type Scene = 'tour' | 'enter' | 'capture' | 'home';

/** A small board playing one idea on a loop, using the real board geometry. */
function MiniBoard({ scene, size }: { scene: Scene; size: number }) {
  const themeId = useProgress((p) => p.board);
  const unit = size / GRID;
  let body: ReactNode = null;
  if (scene === 'tour') {
    const frames: Frame[] = [{ pt: yardSlot('red', 0), at: 0 }];
    let at = 500;
    for (let i = 0; i < HOME; i += 2) frames.push({ pt: cellCenter('red', i), at: (at += 110) });
    frames.push({ pt: homeSpot('red'), at: (at += 300) });
    body = (
      <>
        {(['red', 'green', 'yellow', 'blue'] as Color[]).map((c) => (
          <YardPieces key={c} color={c} unit={unit} count={c === 'red' ? 3 : 4} />
        ))}
        <Walker color="red" frames={frames} period={at + 1400} unit={unit} />
      </>
    );
  } else if (scene === 'enter') {
    const frames: Frame[] = [
      { pt: yardSlot('red', 0), at: 0 },
      { pt: yardSlot('red', 0), at: 1000 },
      { pt: cellCenter('red', 0), at: 1500 },
    ];
    for (let i = 1; i <= 6; i++) frames.push({ pt: cellCenter('red', i), at: 1500 + i * 260 });
    body = (
      <>
        <YardPieces color="red" unit={unit} count={3} />
        <Walker color="red" frames={frames} period={4600} unit={unit} />
      </>
    );
  } else if (scene === 'capture') {
    const target = openSquare(20);
    const from = target - 4;
    const red: Frame[] = [{ pt: cellCenter('red', from), at: 0 }, { pt: cellCenter('red', from), at: 800 }];
    for (let i = 1; i <= 4; i++) red.push({ pt: cellCenter('red', from + i), at: 800 + i * 300 });
    const green: Frame[] = [
      { pt: cellCenter('red', target), at: 0 },
      { pt: cellCenter('red', target), at: 2000 },
      { pt: yardSlot('green', 0), at: 2700 },
    ];
    body = (
      <>
        <YardPieces color="green" unit={unit} count={3} />
        <Walker color="green" frames={green} period={4200} unit={unit} />
        <Walker color="red" frames={red} period={4200} unit={unit} />
      </>
    );
  } else {
    const frames: Frame[] = [];
    let at = 0;
    for (let i = 72; i < HOME; i++) frames.push({ pt: cellCenter('red', i), at: (at += 280) });
    frames.push({ pt: homeSpot('red'), at: (at += 400) });
    body = <Walker color="red" frames={frames} period={at + 1500} unit={unit} />;
  }
  return (
    <View style={[styles.board, { width: size, height: size }]}>
      <BoardArt size={size} themeId={themeId} />
      {body}
    </View>
  );
}

/** Gently bobs its children up and down. */
function Float({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withSequence(withTiming(0, { duration: delay }), withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 900, easing: Easing.inOut(Easing.sin) })), -1, false);
  }, [t, delay]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: -t.value * 5 }] }));
  return <Animated.View style={anim}>{children}</Animated.View>;
}

function Pulse({ children }: { children: ReactNode }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: 650, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [t]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: 1 + t.value * 0.08 }], opacity: 0.75 + t.value * 0.25 }));
  return <Animated.View style={anim}>{children}</Animated.View>;
}

function DiceScene() {
  return (
    <View style={styles.sceneCol}>
      <View style={styles.sceneRow}>
        {[1, 2, 5, 6].map((v, i) => (
          <Float key={v} delay={i * 150}>
            <View style={{ alignItems: 'center' }}>
              <LongDie3D value={v} w={74} />
              <Text style={styles.faceLabel}>{v}</Text>
            </View>
          </Float>
        ))}
      </View>
      <View style={styles.sceneRow}>
        {[true, false, true, true, false, true, false].map((up, i) => (
          <Float key={i} delay={i * 100}>
            <Cowrie3D up={up} w={26} />
          </Float>
        ))}
      </View>
    </View>
  );
}

function TurnScene() {
  const { t } = useTranslation();
  const step = (n: number, label: string, child: ReactNode) => (
    <View style={styles.step}>
      <View style={styles.stepNum}>
        <Text style={styles.stepNumText}>{n}</Text>
      </View>
      <View style={styles.stepPic}>{child}</View>
      <Text style={styles.stepLabel}>{label}</Text>
    </View>
  );
  const arrow = <Image source={IMG.arrow} style={styles.arrow} resizeMode="contain" />;
  return (
    <View style={styles.sceneRow}>
      {step(
        1,
        t('guide.step1'),
        <Pulse>
          <View style={styles.fakeThrow}>
            <Text style={styles.fakeThrowText}>▶ {t('game.throw')}</Text>
          </View>
        </Pulse>,
      )}
      {arrow}
      {step(
        2,
        t('guide.step2'),
        <View style={{ gap: 2 }}>
          <View style={{ opacity: 0.6 }}>
            <LongDie3D value={2} w={60} />
          </View>
          <Pulse>
            <View style={styles.pickedDie}>
              <LongDie3D value={5} w={60} />
            </View>
          </Pulse>
        </View>,
      )}
      {arrow}
      {step(
        3,
        t('guide.step3'),
        <View style={styles.glowPiece}>
          <Pulse>
            <View style={styles.ring} />
          </Pulse>
          <Image source={PIECE_IMG.red} style={styles.bigPiece} />
        </View>,
      )}
    </View>
  );
}

function BonusScene() {
  const { t } = useTranslation();
  return (
    <View style={styles.sceneCol}>
      <View style={styles.sceneRow}>
        {[6, 6, 2].map((v, i) => (
          <Float key={i} delay={i * 150}>
            <LongDie3D value={v} w={78} />
          </Float>
        ))}
      </View>
      <Pulse>
        <View style={styles.bonusRibbon}>
          <Image source={IMG.star} style={{ width: 22, height: 22 }} />
          <Text style={styles.bonusText}>{t('game.extraThrow')}</Text>
          <Image source={IMG.star} style={{ width: 22, height: 22 }} />
        </View>
      </Pulse>
    </View>
  );
}

type Step = { title: string; body: string; picture: (size: number) => ReactNode };

export default function Guide() {
  const { t } = useTranslation();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { width, height } = useWindowDimensions();
  const set = useSettings((s) => s.set);
  const [i, setI] = useState(0);

  const steps: Step[] = [
    { title: t('rules.goalTitle'), body: t('rules.goal'), picture: (s) => <MiniBoard scene="tour" size={s} /> },
    { title: t('rules.diceTitle'), body: t('rules.dice'), picture: () => <DiceScene /> },
    { title: t('rules.enterTitle'), body: t('rules.enter'), picture: (s) => <MiniBoard scene="enter" size={s} /> },
    { title: t('guide.turnTitle'), body: t('guide.turn'), picture: () => <TurnScene /> },
    { title: t('rules.captureTitle'), body: t('rules.capture'), picture: (s) => <MiniBoard scene="capture" size={s} /> },
    { title: t('rules.homeTitle'), body: t('rules.home'), picture: (s) => <MiniBoard scene="home" size={s} /> },
    { title: t('rules.bonusTitle'), body: t('rules.bonus'), picture: () => <BonusScene /> },
  ];
  const step = steps[i];
  const last = i === steps.length - 1;
  const boardSize = Math.min(height - 120, width * 0.42);

  const finish = () => {
    set({ seenGuide: true });
    if (next === 'game') router.replace('/game');
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const go = (d: number) => {
    playSound('tap');
    setI((v) => Math.max(0, Math.min(steps.length - 1, v + d)));
  };

  return (
    <Screen title={t('guide.title')} right={!last ? <Button label={t('guide.skip')} variant="secondary" compact onPress={finish} /> : undefined}>
      <View style={styles.row}>
        <Animated.View key={`pic-${i}`} entering={FadeIn.duration(400)} style={[styles.pictureCol, { width: width * 0.46 }]}>
          {step.picture(boardSize)}
        </Animated.View>
        <View style={styles.textCol}>
          <Animated.View key={`text-${i}`} entering={FadeInRight.duration(350)} style={{ flex: 1 }}>
            <WoodPanel style={styles.card} radius={16}>
              <Text style={styles.count}>
                {i + 1} / {steps.length}
              </Text>
              <Text style={styles.title}>{step.title}</Text>
              <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                <Text style={styles.body}>{step.body}</Text>
              </ScrollView>
            </WoodPanel>
          </Animated.View>
          <View style={styles.dots}>
            {steps.map((_, k) => (
              <Pressable key={k} hitSlop={6} onPress={() => setI(k)} accessibilityRole="button" accessibilityLabel={`${k + 1}`}>
                <View style={[styles.dot, k === i && styles.dotOn]} />
              </Pressable>
            ))}
          </View>
          <View style={styles.nav}>
            {i > 0 ? <Button label={t('guide.back')} variant="secondary" compact onPress={() => go(-1)} style={{ flex: 1 }} /> : <View style={{ flex: 1 }} />}
            {last ? (
              <Button label={t('guide.play')} icon="play" onPress={finish} style={{ flex: 1.4 }} />
            ) : (
              <Button label={t('guide.next')} icon="play" onPress={() => go(1)} style={{ flex: 1.4 }} />
            )}
          </View>
          {last && (
            <Pressable onPress={() => router.push('/rules')} accessibilityRole="link" style={{ alignSelf: 'center' }}>
              <Text style={styles.link}>{t('guide.allRules')}</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', gap: 14, paddingHorizontal: 14, paddingBottom: 10, paddingTop: 4 },
  pictureCol: { alignItems: 'center', justifyContent: 'center' },
  textCol: { flex: 1, gap: 8 },
  card: { flex: 1, paddingVertical: 16, paddingHorizontal: 22, gap: 4 },
  count: { color: theme.gold, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '800', fontSize: 22 },
  body: { color: theme.text, fontSize: 15, lineHeight: 22 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#00000066', borderWidth: 1.5, borderColor: theme.goldDark },
  dotOn: { backgroundColor: theme.goldLight, borderColor: theme.goldLight, width: 22 },
  nav: { flexDirection: 'row', gap: 10 },
  link: { color: theme.goldLight, textDecorationLine: 'underline', fontSize: 14, paddingVertical: 2 },
  board: {
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  piece: { position: 'absolute', left: 0, top: 0 },
  yard: { position: 'absolute', borderWidth: 2, borderColor: 'rgba(226, 174, 72, 0.55)' },
  sceneCol: { alignItems: 'center', gap: 18 },
  sceneRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap' },
  faceLabel: { color: theme.goldLight, fontWeight: '800', fontSize: 15, marginTop: 2 },
  step: { alignItems: 'center', gap: 6, width: 92 },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: theme.gold, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: theme.ink, fontWeight: '900' },
  stepPic: { height: 80, alignItems: 'center', justifyContent: 'center' },
  stepLabel: { color: theme.text, fontSize: 12, textAlign: 'center', fontWeight: '600' },
  arrow: { width: 26, height: 20, marginTop: 10 },
  fakeThrow: { backgroundColor: theme.green, borderColor: theme.goldLight, borderWidth: 2, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  fakeThrowText: { color: '#fff', fontWeight: '800', fontFamily: theme.serif },
  pickedDie: { borderWidth: 2, borderColor: theme.goldLight, borderRadius: 10, backgroundColor: '#FFE7A022' },
  glowPiece: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 58, height: 58, borderRadius: 29, borderWidth: 3, borderColor: theme.goldLight },
  bigPiece: { position: 'absolute', width: 46, height: 46 },
  bonusRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.ribbon,
    borderColor: theme.goldLight,
    borderWidth: 2,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  bonusText: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '800', fontSize: 20 },
});
