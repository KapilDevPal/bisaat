import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { playSound } from '../audio/feedback';
import { Icon, IconName, WoodPanel } from '../components/art';
import { Flag } from '../components/illustrations';
import { Screen } from '../components/Screen';
import { Button, Section, Segmented, SwitchRow } from '../components/ui';
import { LanguageSetting, LANGUAGES } from '../i18n';
import { useProgress } from '../store/progress';
import { Speed, useSettings } from '../store/settings';
import { theme } from '../theme';

type Tab = 'game' | 'audio' | 'language' | 'about';
const TABS: { id: Tab; icon: IconName; label: string }[] = [
  { id: 'game', icon: 'gear', label: 'settings.tabGame' },
  { id: 'audio', icon: 'sound', label: 'settings.tabAudio' },
  { id: 'language', icon: 'globe', label: 'settings.tabLanguage' },
  { id: 'about', icon: 'book', label: 'settings.tabAbout' },
];

export default function Settings() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ tab?: Tab }>();
  const [tab, setTab] = useState<Tab>(params.tab ?? 'game');
  const s = useSettings();
  const reset = useProgress((p) => p.resetChallenges);
  const languages: { code: LanguageSetting; label: string }[] = [{ code: 'system', label: t('settings.system') }, ...LANGUAGES];

  return (
    <Screen title={t('home.settings')}>
      <View style={styles.row}>
        <WoodPanel style={styles.tabs} corners={false}>
          {TABS.map((x) => {
            const on = x.id === tab;
            return (
              <Pressable
                key={x.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  playSound('tap');
                  setTab(x.id);
                }}
                style={[styles.tab, on && styles.tabOn]}
              >
                <Icon name={x.icon} size={18} color={on ? theme.ink : theme.goldLight} />
                <Text style={[styles.tabText, on && { color: theme.ink }]}>{t(x.label)}</Text>
              </Pressable>
            );
          })}
        </WoodPanel>

        <WoodPanel style={styles.panel}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {tab === 'game' && (
              <>
                <Section title={t('settings.name')}>
                  <TextInput
                    value={s.name}
                    onChangeText={(name) => s.set({ name })}
                    placeholder={t('setup.you')}
                    placeholderTextColor={theme.textDim}
                    style={styles.input}
                    maxLength={16}
                  />
                </Section>
                <Section title={t('settings.speed')}>
                  <Segmented<Speed>
                    value={s.speed}
                    onChange={(speed) => s.set({ speed })}
                    options={(['slow', 'normal', 'fast'] as const).map((v) => ({ value: v, label: t(`settings.${v}`) }))}
                  />
                </Section>
                <Section>
                  <SwitchRow label={t('settings.autoMove')} value={s.autoMove} onChange={(autoMove) => s.set({ autoMove })} />
                </Section>
                <Button
                  variant="secondary"
                  compact
                  label={t('settings.reset')}
                  onPress={() =>
                    Alert.alert(t('settings.reset'), t('settings.resetConfirm'), [
                      { text: t('common.cancel'), style: 'cancel' },
                      { text: t('settings.resetDo'), style: 'destructive', onPress: reset },
                    ])
                  }
                />
              </>
            )}
            {tab === 'audio' && (
              <Section>
                <SwitchRow label={t('settings.sound')} value={s.sound} onChange={(sound) => s.set({ sound })} />
                <SwitchRow label={t('settings.music')} value={s.music} onChange={(music) => s.set({ music })} />
                <SwitchRow label={t('settings.haptics')} value={s.haptics} onChange={(haptics) => s.set({ haptics })} />
              </Section>
            )}
            {tab === 'language' && (
              <>
                <Text style={styles.heading}>{t('settings.selectLanguage')}</Text>
                <View style={styles.flags}>
                  {languages.map((l) => {
                    const on = s.language === l.code;
                    return (
                      <Pressable
                        key={l.code}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: on }}
                        onPress={() => {
                          playSound('tap');
                          s.set({ language: l.code });
                        }}
                        style={[styles.flag, on && styles.flagOn]}
                      >
                        <Flag code={l.code} width={58} />
                        <Text style={styles.flagText} numberOfLines={1}>
                          {l.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
            {tab === 'about' && (
              <>
                <Text style={styles.heading}>{t('app.name')}</Text>
                <Text style={styles.about}>{t('app.tagline')}</Text>
                <Text style={styles.about}>{t('settings.about')}</Text>
                <Button label={t('home.rules')} icon="book" variant="secondary" compact onPress={() => router.push('/rules')} />
                <Button label={t('home.story')} icon="book" variant="secondary" compact onPress={() => router.push('/story')} style={{ marginTop: 8 }} />
              </>
            )}
          </ScrollView>
        </WoodPanel>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', gap: 12, padding: 12 },
  tabs: { width: 170, padding: 10, gap: 6 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10 },
  tabOn: { backgroundColor: theme.gold },
  tabText: { color: theme.goldLight, fontSize: 15, fontWeight: '600' },
  panel: { flex: 1 },
  content: { padding: 18 },
  input: {
    backgroundColor: theme.woodDark,
    color: theme.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: theme.goldDark,
  },
  heading: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 18, textAlign: 'center', marginBottom: 12 },
  flags: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  flag: { width: 96, alignItems: 'center', padding: 8, borderRadius: 12, borderWidth: 2, borderColor: 'transparent', gap: 6 },
  flagOn: { borderColor: theme.goldLight, backgroundColor: '#FFFFFF18' },
  flagText: { color: theme.text, fontSize: 13 },
  about: { color: theme.text, textAlign: 'center', marginBottom: 12, lineHeight: 20 },
});
