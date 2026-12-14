import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { IMG } from '../assets';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { avatarDef } from '../collection';
import { BoardArt } from '../components/BoardArt';
import { Lotus, SceneBackground } from '../components/art';
import { Avatar, Plaque } from '../components/illustrations';
import { PalaceScene } from '../components/scenes';
import { Button } from '../components/ui';
import { useSettings } from '../store/settings';
import { theme } from '../theme';

/** A painted scene: two royal players at a chausar board under the palace arches. */
function Painting({ width, height }: { width: number; height: number }) {
  const board = Math.min(width * 0.42, height * 0.62);
  return (
    <View style={[styles.painting, { width, height }]}>
      <PalaceScene width={width} height={height} />
      <View style={[styles.table, { width: width * 0.9, height: height * 0.42 }]} />
      <View style={[styles.boardTilt, { left: (width - board) / 2, top: height - board * 0.95 }]}>
        <BoardArt size={board} />
      </View>
      <View style={[styles.player, { left: width * 0.04 }]}>
        <Avatar def={avatarDef('raja')} size={height * 0.3} ring={theme.ribbon} />
      </View>
      <View style={[styles.player, { right: width * 0.04 }]}>
        <Avatar def={avatarDef('senapati')} size={height * 0.3} ring="#2E5FB8" />
      </View>
    </View>
  );
}

export default function Story() {
  const { t } = useTranslation();
  const { intro } = useLocalSearchParams<{ intro?: string }>();
  const { width, height } = useWindowDimensions();
  const set = useSettings((s) => s.set);
  const [page, setPage] = useState(0);

  const pages = [
    { title: t('intro.title'), subtitle: t('intro.subtitle'), body: [t('intro.p1'), t('intro.p2')], ask: t('intro.ready'), button: t('intro.next') },
    { title: t('story.page2Title'), body: [t('story.page2')], ask: t('story.page2Ask'), button: intro ? t('story.continue') : t('story.begin') },
  ];
  const p = pages[page];

  const next = () => {
    if (page < pages.length - 1) return setPage(page + 1);
    if (intro) {
      set({ seenIntro: true });
      router.replace('/');
    } else router.replace('/challenges');
  };

  const paintW = width * 0.52;
  const paintH = height * 0.78;

  return (
    <View style={styles.root}>
      <SceneBackground width={width} height={height} />
      <Image source={IMG.skyline} style={[styles.skyline, { width, height: width * (91 / 1373) }]} resizeMode="stretch" />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        <Animated.View key={`paint-${page}`} entering={FadeIn.duration(500)}>
          {page === 0 ? (
            <View style={[styles.painting, { width: paintW, height: paintH }]}>
              <Image source={IMG.storyCourt} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            </View>
          ) : (
            <Painting width={paintW} height={paintH} />
          )}
        </Animated.View>
        <Animated.View key={`scroll-${page}`} entering={FadeInRight.duration(450)} style={styles.scrollWrap}>
          <View style={styles.rod} />
          <View style={styles.scroll}>
            <Lotus size={34} />
            {page === 1 ? <Plaque title={p.title} /> : <Text style={styles.title}>{p.title}</Text>}
            {p.subtitle && <Text style={styles.subtitle}>— {p.subtitle} —</Text>}
            {p.body.map((b) => (
              <Text key={b} style={styles.body}>
                {b}
              </Text>
            ))}
            <Text style={styles.ask}>{p.ask}</Text>
          </View>
          <View style={styles.rod} />
          <Button label={p.button} icon="play" onPress={next} style={styles.next} />
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  safe: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', padding: 10 },
  skyline: { position: 'absolute', left: 0, bottom: 0, opacity: 0.55 },
  painting: { borderRadius: 18, overflow: 'hidden', borderWidth: 3, borderColor: theme.gold },
  table: {
    position: 'absolute',
    bottom: -20,
    alignSelf: 'center',
    backgroundColor: '#8E1C1A',
    borderRadius: 400,
    borderTopWidth: 3,
    borderColor: theme.gold,
  },
  boardTilt: { position: 'absolute', transform: [{ perspective: 700 }, { rotateX: '58deg' }] },
  player: { position: 'absolute', bottom: '22%' },
  scrollWrap: { width: '40%', maxWidth: 360, alignItems: 'center' },
  rod: { width: '100%', height: 14, borderRadius: 7, backgroundColor: theme.parchmentDark, borderWidth: 1, borderColor: theme.goldDark },
  scroll: {
    width: '94%',
    backgroundColor: theme.parchment,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 6,
  },
  title: { color: '#5A1A0E', fontFamily: theme.serif, fontWeight: '800', fontSize: 30 },
  subtitle: { color: '#5A3A1A', fontFamily: theme.serif, fontSize: 13, marginTop: -4 },
  body: { color: '#3A220E', fontFamily: theme.serif, fontSize: 13.5, lineHeight: 19, textAlign: 'center' },
  ask: { color: theme.ribbonDark, fontFamily: theme.serif, fontWeight: '700', fontSize: 15, textAlign: 'center' },
  next: { marginTop: 10, alignSelf: 'flex-end', backgroundColor: theme.ribbon, minWidth: 150 },
});
