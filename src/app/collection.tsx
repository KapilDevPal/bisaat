import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { haptic, playSound } from '../audio/feedback';
import { AVATARS, BOARD_THEMES } from '../collection';
import { BoardArt } from '../components/BoardArt';
import { Avatar, Coin } from '../components/illustrations';
import { Screen } from '../components/Screen';
import { Segmented } from '../components/ui';
import { useProgress } from '../store/progress';
import { theme } from '../theme';

type Tab = 'boards' | 'avatars';

export default function Collection() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('boards');
  const { owned, board, avatar, buy, equip } = useProgress();
  const items: { id: string; price: number }[] = tab === 'boards' ? BOARD_THEMES : AVATARS;

  const onPress = (id: string, price: number) => {
    const kind = tab === 'boards' ? 'board' : 'avatar';
    if (owned.includes(id)) {
      equip(kind, id);
      playSound('tap');
      return;
    }
    if (buy(id, price)) {
      equip(kind, id);
      playSound('bonus');
      haptic('success');
    } else {
      playSound('pass');
      Alert.alert(t('collection.notEnough'));
    }
  };

  return (
    <Screen title={t('collection.title')} coins>
      <View style={styles.tabs}>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'boards', label: t('collection.boards') },
            { value: 'avatars', label: t('collection.avatars') },
          ]}
        />
      </View>
      <FlatList
        key={tab}
        horizontal
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const has = owned.includes(item.id);
          const inUse = (tab === 'boards' ? board : avatar) === item.id;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => onPress(item.id, item.price)}
              style={({ pressed }) => [styles.card, inUse && styles.inUse, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              {tab === 'boards' ? (
                <BoardArt size={130} themeId={item.id} />
              ) : (
                <Avatar def={AVATARS.find((a) => a.id === item.id)!} size={110} glow={inUse} />
              )}
              <Text style={styles.name} numberOfLines={1}>
                {t(`collection.${item.id}`)}
              </Text>
              {inUse ? (
                <Text style={styles.status}>{t('collection.equipped')}</Text>
              ) : has ? (
                <Text style={[styles.status, { color: theme.greenLight }]}>{t('collection.equip')}</Text>
              ) : (
                <View style={styles.price}>
                  <Coin size={18} />
                  <Text style={styles.priceText}>{item.price}</Text>
                </View>
              )}
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: { width: 320, alignSelf: 'center', marginTop: 8 },
  list: { padding: 14, gap: 12, alignItems: 'center' },
  card: {
    width: 160,
    alignItems: 'center',
    padding: 12,
    gap: 6,
    borderRadius: 16,
    backgroundColor: '#00000066',
    borderWidth: 2,
    borderColor: theme.goldDark,
  },
  inUse: { borderColor: theme.goldLight, backgroundColor: '#6E422088' },
  name: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 15 },
  status: { color: theme.goldLight, fontWeight: '700' },
  price: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  priceText: { color: theme.goldLight, fontWeight: '800', fontSize: 15 },
});
