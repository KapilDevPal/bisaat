import { useTranslation } from 'react-i18next';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { theme } from '../theme';
import { Crown, IconName, RibbonShape, Trophy, WoodPanel } from './art';
import { Coin } from './illustrations';
import { Button, Stars } from './ui';

export interface ResultAction {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  icon?: IconName;
}

/** Falling confetti in festival colours. */
function Confetti() {
  const colors = [theme.goldLight, '#E2322B', '#34A83A', '#1F63D8', '#F5C21B', '#E86FB0'];
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      {Array.from({ length: 36 }, (_, i) => (
        <Animated.View
          key={i}
          entering={FadeIn.delay((i % 12) * 60).duration(600)}
          style={{
            position: 'absolute',
            left: `${(i * 37) % 100}%`,
            top: `${(i * 53) % 90}%`,
            width: 6 + (i % 3) * 2,
            height: 10 + (i % 4) * 2,
            backgroundColor: colors[i % colors.length],
            transform: [{ rotate: `${(i * 47) % 180}deg` }],
            borderRadius: 2,
            opacity: 0.85,
          }}
        />
      ))}
    </View>
  );
}

export function ResultModal({
  visible,
  won,
  title,
  subtitle,
  stars,
  coins,
  actions,
}: {
  visible: boolean;
  /** You (or your team) won: trophy and ribbon. Otherwise a parchment card names the winner. */
  won: boolean;
  title: string;
  subtitle?: string;
  stars?: number;
  coins?: number;
  actions: ResultAction[];
}) {
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent supportedOrientations={['landscape']}>
      <View style={styles.backdrop}>
        {won && <Confetti />}
        <View style={styles.row}>
          <Animated.View entering={ZoomIn.springify().damping(13)} style={styles.left}>
            {won ? (
              <>
                <Trophy size={130} />
                <View style={styles.ribbon}>
                  <RibbonShape width={260} height={52} />
                  <Text style={styles.ribbonText} numberOfLines={1} adjustsFontSizeToFit>
                    {title}
                  </Text>
                </View>
                <Text style={styles.subtitle}>{subtitle}</Text>
              </>
            ) : (
              <View style={styles.parchment}>
                <Crown size={40} />
                <Text style={styles.parchTitle}>{title}</Text>
                {subtitle ? <Text style={styles.parchSub}>{subtitle}</Text> : null}
              </View>
            )}
          </Animated.View>

          <Animated.View entering={FadeIn.delay(250).duration(400)} style={styles.right}>
            {(coins !== undefined || stars !== undefined) && (
              <WoodPanel style={styles.rewards}>
                <Text style={styles.rewardsTitle}>{t('game.rewards')}</Text>
                {coins !== undefined && (
                  <View style={styles.rewardRow}>
                    <Coin size={26} />
                    <Text style={styles.rewardText}>+{coins}</Text>
                  </View>
                )}
                {stars !== undefined && (
                  <View style={styles.rewardRow}>
                    <Stars count={stars} size={22} />
                  </View>
                )}
              </WoodPanel>
            )}
            {actions.map((a) => (
              <Button key={a.label} label={a.label} onPress={a.onPress} variant={a.variant} icon={a.icon} compact />
            ))}
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

export function PauseModal({
  visible,
  onResume,
  onRestart,
  onHome,
}: {
  visible: boolean;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent supportedOrientations={['landscape']} onRequestClose={onResume}>
      <View style={styles.backdrop}>
        <Animated.View entering={ZoomIn.duration(220)}>
          <WoodPanel style={styles.pause}>
            <Text style={styles.pauseTitle}>{t('game.paused')}</Text>
            <Button label={t('game.resume')} icon="play" onPress={onResume} compact />
            <Button label={t('game.restart')} icon="restart" variant="secondary" onPress={onRestart} compact />
            <Button label={t('game.home')} icon="home" variant="secondary" onPress={onHome} compact />
          </WoodPanel>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#000000B0', alignItems: 'center', justifyContent: 'center', padding: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 36 },
  left: { alignItems: 'center' },
  ribbon: { width: 260, height: 65, alignItems: 'center', justifyContent: 'center', marginTop: -14 },
  ribbonText: {
    color: theme.goldLight,
    fontSize: 28,
    fontFamily: theme.serif,
    fontWeight: '800',
    paddingHorizontal: 40,
    marginTop: -10,
    textShadowColor: '#000',
    textShadowRadius: 2,
    textShadowOffset: { width: 1, height: 1 },
  },
  subtitle: { color: theme.goldLight, fontSize: 20, fontFamily: theme.serif, fontWeight: '700', marginTop: 2 },
  parchment: {
    backgroundColor: theme.parchment,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.parchmentDark,
    paddingHorizontal: 30,
    paddingVertical: 20,
    alignItems: 'center',
    minWidth: 220,
    transform: [{ rotate: '-2deg' }],
  },
  parchTitle: { color: '#3A220E', fontSize: 26, fontFamily: theme.serif, fontWeight: '800', textAlign: 'center', marginTop: 6 },
  parchSub: { color: '#6A4A2A', fontSize: 15, fontFamily: theme.serif, marginTop: 4, textAlign: 'center' },
  right: { width: 210, gap: 8 },
  rewards: { padding: 14, alignItems: 'center', gap: 4, marginBottom: 4 },
  rewardsTitle: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 17 },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rewardText: { color: theme.text, fontSize: 22, fontWeight: '800' },
  pause: { width: 240, padding: 20, gap: 10 },
  pauseTitle: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '800', fontSize: 24, textAlign: 'center', marginBottom: 4 },
});
