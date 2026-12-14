import { Href, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { playSound } from '../audio/feedback';
import { WoodPanel } from '../components/art';
import { ModeArt, ModePicture } from '../components/illustrations';
import { Screen } from '../components/Screen';
import { theme } from '../theme';

const MODES: { title: string; sub: string; art: ModeArt; href: Href }[] = [
  { title: 'home.classic', sub: 'modes.classicSub', art: 'board', href: '/setup?mode=classic' },
  { title: 'home.quick', sub: 'modes.quickSub', art: 'stopwatch', href: '/setup?mode=quick' },
  { title: 'home.vsComputer', sub: 'modes.vsSub', art: 'robot', href: '/setup?mode=vsComputer' },
  { title: 'home.local', sub: 'modes.localSub', art: 'people', href: '/setup?mode=local' },
  { title: 'home.team', sub: 'modes.teamSub', art: 'shield', href: '/setup?mode=team' },
  { title: 'home.challenges', sub: 'modes.challengeSub', art: 'star', href: '/challenges' },
];

export default function Modes() {
  const { t } = useTranslation();
  return (
    <Screen title={t('modes.title')} coins>
      <View style={styles.grid}>
        {MODES.map((m, i) => (
          <Animated.View key={m.title} entering={FadeIn.delay(i * 40).duration(250)} style={styles.cell}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(m.title)}
              onPress={() => {
                playSound('tap');
                router.push(m.href);
              }}
              style={({ pressed }) => [{ flex: 1 }, pressed && { transform: [{ scale: 0.96 }] }]}
            >
              <WoodPanel style={styles.tile}>
                <ModePicture kind={m.art} size={52} />
                <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
                  {t(m.title)}
                </Text>
                <Text style={styles.sub} numberOfLines={1}>
                  {t(m.sub)}
                </Text>
              </WoodPanel>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: 12, padding: 12 },
  cell: { width: '30%', maxWidth: 230, height: '44%', minHeight: 120 },
  tile: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 10, gap: 2 },
  title: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 17, marginTop: 4 },
  sub: { color: theme.textDim, fontSize: 12 },
});
