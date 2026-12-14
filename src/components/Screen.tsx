import { router } from 'expo-router';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProgress } from '../store/progress';
import { theme } from '../theme';
import { SceneBackground } from './art';
import { Coin, Plaque, RoundButton } from './illustrations';

export function CoinBadge() {
  const coins = useProgress((s) => s.coins);
  return (
    <View style={styles.coins} accessibilityLabel={`${coins}`}>
      <Coin size={20} />
      <Text style={styles.coinText}>{coins}</Text>
    </View>
  );
}

/** Backdrop, back button, title plaque and coin count shared by the menu screens. */
export function Screen({
  title,
  children,
  back = true,
  coins = false,
  right,
}: {
  title?: string;
  children: ReactNode;
  back?: boolean;
  coins?: boolean;
  right?: ReactNode;
}) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  return (
    <View style={styles.root}>
      <SceneBackground width={width} height={height} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        {(title || back) && (
          <View style={styles.header}>
            <View style={styles.side}>
              {back && (
                <RoundButton
                  icon="back"
                  label={t('common.back')}
                  onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
                />
              )}
            </View>
            {title ? (
              <Animated.View entering={FadeInDown.springify().damping(13)}>
                <Plaque title={title} />
              </Animated.View>
            ) : (
              <View />
            )}
            <View style={[styles.side, { alignItems: 'flex-end' }]}>
              {right}
              {coins && <CoinBadge />}
            </View>
          </View>
        )}
        <Animated.View entering={FadeIn.delay(80).duration(350)} style={{ flex: 1 }}>
          {children}
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 6 },
  side: { width: 120, flexDirection: 'row', gap: 8 },
  coins: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.woodDark,
    borderColor: theme.gold,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  coinText: { color: theme.goldLight, fontWeight: '800', fontSize: 15 },
});
