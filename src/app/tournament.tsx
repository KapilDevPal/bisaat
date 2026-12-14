import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { startTournamentRound, TOURNAMENT } from '../collection';
import { Trophy, WoodPanel } from '../components/art';
import { Coin } from '../components/illustrations';
import { Screen } from '../components/Screen';
import { Button } from '../components/ui';
import { useGame } from '../store/game';
import { useProgress } from '../store/progress';
import { useSettings } from '../store/settings';
import { BOT_NAMES, theme } from '../theme';

export default function Tournament() {
  const { t } = useTranslation();
  const round = useProgress((s) => s.tournamentRound);
  const won = useProgress((s) => s.tournamentsWon);
  const name = useSettings((s) => s.name);
  const start = useGame((s) => s.start);

  const play = () => {
    start(startTournamentRound(round, name || t('setup.you'), BOT_NAMES[(round + 1) % BOT_NAMES.length]));
    router.push('/game');
  };

  return (
    <Screen title={t('tournament.title')} coins>
      <View style={styles.row}>
        <View style={styles.trophy}>
          <Trophy size={150} />
          <Text style={styles.won}>{t('tournament.won', { n: won })}</Text>
          <Text style={styles.intro}>{t('tournament.intro')}</Text>
        </View>
        <View style={styles.bracket}>
          {TOURNAMENT.map((r, i) => {
            const state = i < round ? 'done' : i === round ? 'now' : 'later';
            return (
              <WoodPanel key={i} style={[styles.round, state === 'later' && { opacity: 0.55 }]} corners={false}>
                <View style={[styles.badge, state === 'done' && { backgroundColor: theme.green }, state === 'now' && { backgroundColor: theme.gold }]}>
                  <Text style={styles.badgeText}>{state === 'done' ? '✓' : i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roundTitle}>{t(`tournament.r${i}`)}</Text>
                  <Text style={styles.meta}>
                    {t(`setup.${r.ruleset}`)} · {t('tournament.vs', { level: t(`setup.${r.opponent}`) })}
                  </Text>
                </View>
                <View style={styles.prize}>
                  <Coin size={18} />
                  <Text style={styles.prizeText}>{r.reward}</Text>
                </View>
              </WoodPanel>
            );
          })}
          <Button label={`${t('tournament.play')}: ${t(`tournament.r${round}`)}`} icon="play" onPress={play} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 30, padding: 12 },
  trophy: { alignItems: 'center', width: 220 },
  won: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 16, marginTop: 6 },
  intro: { color: theme.textDim, textAlign: 'center', marginTop: 4 },
  bracket: { width: 340, gap: 8 },
  round: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.woodDark,
    borderWidth: 1.5,
    borderColor: theme.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontWeight: '800' },
  roundTitle: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 16 },
  meta: { color: theme.textDim, fontSize: 12 },
  prize: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  prizeText: { color: theme.goldLight, fontWeight: '800' },
});
