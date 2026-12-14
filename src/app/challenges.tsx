import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { playSound } from '../audio/feedback';
import { CHALLENGES, startChallenge } from '../challenges/challenges';
import { describeChallenge } from '../challenges/describe';
import { Stars } from '../components/ui';
import { useGame } from '../store/game';
import { useProgress } from '../store/progress';
import { useSettings } from '../store/settings';
import { BOT_NAMES, theme } from '../theme';

export default function Challenges() {
  const { t } = useTranslation();
  const stars = useProgress((s) => s.stars);
  const myName = useSettings((s) => s.name);
  const start = useGame((s) => s.start);

  return (
    <Screen title={t('challenges.title')} coins>
      <FlatList
        data={CHALLENGES}
        numColumns={2}
        columnWrapperStyle={{ gap: 10 }}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => {
          const earned = stars[item.id] ?? 0;
          const locked = index > 0 && !stars[CHALLENGES[index - 1].id];
          const d = describeChallenge(item, t);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: locked }}
              disabled={locked}
              onPress={() => {
                playSound('tap');
                start(startChallenge(item, myName || t('setup.you'), (i) => BOT_NAMES[i % BOT_NAMES.length]));
                router.push('/game');
              }}
              style={({ pressed }) => [styles.card, pressed && { backgroundColor: '#6E422088' }, locked && { opacity: 0.45 }]}
            >
              <View style={[styles.badge, earned > 0 && { backgroundColor: theme.gold }]}>
                <Text style={[styles.badgeText, earned > 0 && { color: theme.ink }]}>{locked ? '🔒' : index + 1}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.titleRow}>
                  <Text style={styles.title} numberOfLines={1}>
                    {t(`challenges.${item.id}`)}
                  </Text>
                  <Stars count={earned} size={15} />
                </View>
                <Text style={styles.goal}>
                  {d.goal}
                  {d.extras ? ` · ${d.extras}` : ''}
                </Text>
                <Text style={styles.meta}>{d.rules}</Text>
                <Text style={styles.meta}>
                  {d.opponents}
                  {d.partner ? ` · ${d.partner}` : ''}
                </Text>
                {locked ? (
                  <Text style={styles.meta}>{t('challenges.locked')}</Text>
                ) : (
                  <Text style={styles.stars}>{t('challenges.starsHint', { three: item.stars[0], two: item.stars[1] })}</Text>
                )}
              </View>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  card: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#00000066',
    borderRadius: theme.radius,
    padding: 12,
    borderWidth: 1.5,
    borderColor: theme.goldDark,
  },
  badge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.bgRaised,
    borderWidth: 1.5,
    borderColor: theme.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: theme.goldLight, fontWeight: '800', fontSize: 15 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { color: theme.text, fontSize: 17, fontWeight: '700', fontFamily: theme.serif, flexShrink: 1 },
  goal: { color: theme.goldLight, fontSize: 14 },
  meta: { color: theme.textDim, fontSize: 12 },
  stars: { color: theme.gold, fontSize: 12, marginTop: 2 },
});
