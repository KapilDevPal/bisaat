import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CHALLENGES } from '../challenges/challenges';
import { WoodPanel } from '../components/art';
import { Screen } from '../components/Screen';
import { GameMode } from '../engine/types';
import { useProgress } from '../store/progress';
import { theme } from '../theme';

const MODE_KEYS: [GameMode, string][] = [
  ['classic', 'home.classic'],
  ['quick', 'home.quick'],
  ['vsComputer', 'home.vsComputer'],
  ['local', 'home.local'],
  ['team', 'home.team'],
  ['challenge', 'home.challenges'],
  ['tournament', 'home.tournament'],
];

export default function Stats() {
  const { t } = useTranslation();
  const { stats, stars } = useProgress();
  const totalStars = Object.values(stars).reduce((a, b) => a + b, 0);
  const tiles = [
    [t('stats.played'), stats.played],
    [t('stats.won'), stats.won],
    [t('stats.winRate'), stats.played ? `${Math.round((stats.won / stats.played) * 100)}%` : '—'],
    [t('stats.streak'), stats.bestStreak],
    [t('stats.captures'), stats.captures],
    [t('stats.lost'), stats.lost],
    [t('stats.home'), stats.home],
    [t('stats.stars'), `${totalStars}/${CHALLENGES.length * 3}`],
  ] as const;

  return (
    <Screen title={t('stats.title')} coins>
      <ScrollView contentContainerStyle={styles.content}>
        {stats.played === 0 && <Text style={styles.empty}>{t('stats.empty')}</Text>}
        <View style={styles.grid}>
          {tiles.map(([label, value]) => (
            <WoodPanel key={label} style={styles.tile} corners={false}>
              <Text style={styles.value}>{value}</Text>
              <Text style={styles.label} numberOfLines={2}>
                {label}
              </Text>
            </WoodPanel>
          ))}
        </View>
        <Text style={styles.heading}>{t('stats.byMode')}</Text>
        <View style={styles.modes}>
          {MODE_KEYS.map(([mode, key]) => (
            <View key={mode} style={styles.modeRow}>
              <Text style={styles.modeName}>{t(key)}</Text>
              <Text style={styles.modeValue}>{stats.winsByMode[mode] ?? 0}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 30 },
  empty: { color: theme.textDim, textAlign: 'center', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  tile: { width: 150, paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center' },
  value: { color: theme.goldLight, fontSize: 26, fontWeight: '800', fontFamily: theme.serif },
  label: { color: theme.textDim, fontSize: 12, textAlign: 'center' },
  heading: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 17, marginTop: 18, marginBottom: 8, textAlign: 'center' },
  modes: { alignSelf: 'center', width: 420, maxWidth: '100%', gap: 4 },
  modeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#00000055',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  modeName: { color: theme.text },
  modeValue: { color: theme.goldLight, fontWeight: '800' },
});
