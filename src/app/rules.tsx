import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BoardArt } from '../components/BoardArt';
import { Screen } from '../components/Screen';
import { useProgress } from '../store/progress';
import { theme } from '../theme';

const SECTIONS = ['goal', 'board', 'dice', 'enter', 'capture', 'home', 'bonus', 'modes'] as const;

export default function Rules() {
  const { t } = useTranslation();
  const board = useProgress((s) => s.board);
  return (
    <Screen title={t('home.rules')}>
      <View style={styles.row}>
        <View style={styles.boardCol}>
          <BoardArt size={230} themeId={board} />
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
          {SECTIONS.map((k) => (
            <View key={k} style={styles.section}>
              <Text style={styles.heading}>{t(`rules.${k}Title`)}</Text>
              <Text style={styles.body}>{t(`rules.${k}`)}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', gap: 16, paddingHorizontal: 16 },
  boardCol: { justifyContent: 'center' },
  content: { paddingVertical: 12, paddingBottom: 30 },
  section: { marginBottom: 14, backgroundColor: '#00000055', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: theme.goldDark },
  heading: { color: theme.goldLight, fontSize: 18, fontFamily: theme.serif, fontWeight: '700', marginBottom: 4 },
  body: { color: theme.text, fontSize: 14, lineHeight: 21 },
});
