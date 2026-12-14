import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CoinBadge } from '../components/Screen';
import { RoundButton } from '../components/illustrations';
import { Logo, PalaceScene } from '../components/scenes';
import { IMG } from '../assets';
import { Button } from '../components/ui';
import { useGame } from '../store/game';
import { useSettings } from '../store/settings';
import { theme } from '../theme';

export default function Home() {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const saved = useGame((s) => s.game);
  const seenIntro = useSettings((s) => s.seenIntro);
  const sound = useSettings((s) => s.sound);
  const music = useSettings((s) => s.music);
  const set = useSettings((s) => s.set);

  if (!seenIntro) return <Redirect href="/story?intro=1" />;

  const compact = height < 440;
  // Fit logo + menu into the height: the logo shrinks first, the buttons stay tappable.
  const logoScale = Math.max(0.55, Math.min(1, (height - 250) / 200));
  // Tablets and unfolded foldables: grow the logo and menu with the screen instead of leaving them tiny.
  const grow = Math.max(1, Math.min(1.6, width / 915, height / 412));
  const menu = [
    { label: t('home.story'), icon: 'book' as const, onPress: () => router.push('/story') },
    { label: t('home.tournament'), icon: 'trophy' as const, onPress: () => router.push('/tournament') },
    { label: t('home.collection'), icon: 'star' as const, onPress: () => router.push('/collection') },
    { label: t('home.statistics'), icon: 'chart' as const, onPress: () => router.push('/stats') },
  ];

  return (
    <View style={styles.root}>
      <PalaceScene width={width} height={height} />
      <View style={[styles.dice, { pointerEvents: 'none' }]}>
        <Image source={IMG.dicePair} style={{ width: compact ? 120 : 150, height: (compact ? 120 : 150) * (364 / 322) }} resizeMode="contain" />
      </View>

      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.topRow}>
          <View style={styles.row}>
            <RoundButton icon="gear" label={t('home.settings')} onPress={() => router.push('/settings')} />
            <RoundButton icon="globe" label={t('settings.language')} onPress={() => router.push('/settings?tab=language')} />
            <RoundButton icon="help" label={t('guide.title')} onPress={() => router.push('/guide')} />
            <RoundButton icon="share" label={t('home.share')} onPress={() => Share.share({ message: t('home.shareMessage') }).catch(() => {})} />
          </View>
          <View style={styles.row}>
            <CoinBadge />
            <RoundButton icon="music" label={t('settings.music')} active={music} onPress={() => set({ music: !music })} />
            <RoundButton icon={sound ? 'sound' : 'mute'} label={t('settings.sound')} active={sound} onPress={() => set({ sound: !sound })} />
          </View>
        </View>

        <View style={[styles.center, { pointerEvents: 'box-none', transform: [{ scale: grow }] }]}>
          <Animated.View entering={FadeInDown.duration(500)}>
            <Logo title={t('app.name')} tagline={t('app.tagline')} scale={logoScale} />
          </Animated.View>
          <View style={[styles.menu, { gap: compact ? 5 : 8, width: compact ? 240 : 270 }]}>
            <Animated.View entering={FadeInUp.delay(150).duration(260)}>
              <Button label={t('home.play')} icon="play" onPress={() => router.push('/modes')} style={{ minHeight: compact ? 42 : 50 }} />
            </Animated.View>
            {menu.map((m, i) => (
              <Animated.View key={m.label} entering={FadeInUp.delay(220 + i * 70).duration(260)}>
                <Button label={m.label} icon={m.icon} variant="secondary" compact onPress={m.onPress} style={compact ? { minHeight: 32, paddingVertical: 4 } : undefined} />
              </Animated.View>
            ))}
          </View>
        </View>

        <View style={styles.bottomRow}>
          {saved && saved.phase !== 'over' ? (
            <Button label={t('home.continue')} icon="restart" variant="secondary" compact onPress={() => router.push('/game')} />
          ) : (
            <View />
          )}
          <View style={styles.row}>
            <Text style={styles.motto}>{t('home.motto')}</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  safe: { flex: 1, paddingHorizontal: 14, paddingVertical: 8 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  center: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  menu: { marginTop: 4 },
  bottomRow: { marginTop: 'auto', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  motto: { color: theme.goldLight, fontFamily: theme.serif, fontStyle: 'italic', fontSize: 15 },
  dice: { position: 'absolute', left: '8%', bottom: 0, flexDirection: 'row' },
});
