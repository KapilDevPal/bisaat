import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { avatarDef, AVATARS, BOT_AVATAR_BY_NAME, BOT_AVATARS } from '../collection';
import { HOME } from '../engine/board';
import { GameState, PlayerConfig } from '../engine/types';
import { useProgress } from '../store/progress';
import { PIECE_COLORS, theme } from '../theme';
import { Avatar } from './illustrations';

/** Which portrait a player gets: your chosen avatar for the first human, fixed ones for everyone else. */
export function avatarFor(game: GameState, index: number, mine: string) {
  const p = game.config.players[index];
  const firstHuman = game.config.players.findIndex((x) => x.kind === 'human');
  if (p.kind === 'human' && index === firstHuman) return avatarDef(mine);
  if (p.kind === 'bot') {
    const id = BOT_AVATAR_BY_NAME[p.name] ?? BOT_AVATARS[index % BOT_AVATARS.length];
    return avatarDef(id === mine ? 'tara' : id);
  }
  return AVATARS[index % 4];
}

function PlayerCard({ game, index, player }: { game: GameState; index: number; player: PlayerConfig }) {
  const { t } = useTranslation();
  const mine = useProgress((s) => s.avatar);
  const active = index === game.current && game.phase !== 'over';
  const all = player.colors.flatMap((c) => game.pieces[c]!);
  const home = all.filter((x) => x >= HOME).length;
  const color = PIECE_COLORS[player.colors[0]];
  const teams = game.config.mode === 'team';
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = active ? withRepeat(withTiming(1, { duration: 800, easing: Easing.inOut(Easing.sin) }), -1, true) : withTiming(0, { duration: 200 });
  }, [active, pulse]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: 1 + pulse.value * 0.03 }], shadowOpacity: pulse.value * 0.9 }));
  return (
    <Animated.View style={[styles.card, active && styles.active, anim]}>
      <Avatar def={avatarFor(game, index, mine)} size={40} ring={color.fill} glow={active} />
      <View style={{ flexShrink: 1, gap: 2 }}>
        <Text style={styles.name} numberOfLines={1}>
          {player.name}
          {teams ? `  ·  ${t('setup.team', { n: player.team + 1 })}` : ''}
        </Text>
        <View style={styles.dots}>
          {player.colors.map((c) =>
            game.pieces[c]!.map((idx, i) => (
              <View
                key={`${c}-${i}`}
                style={[styles.dot, { borderColor: PIECE_COLORS[c].dark }, idx >= HOME && { backgroundColor: PIECE_COLORS[c].fill }]}
              />
            )),
          )}
        </View>
        <Text style={styles.sub}>{t('game.homeCount', { n: home, total: all.length })}</Text>
      </View>
    </Animated.View>
  );
}

export function PlayerPanel({ game, indices }: { game: GameState; indices?: number[] }) {
  const list = indices ?? game.config.players.map((_, i) => i);
  return (
    <View style={styles.list}>
      {list.map((i) => (
        <PlayerCard key={i} game={game} index={i} player={game.config.players[i]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 6 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 26,
    backgroundColor: '#00000055',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  active: {
    borderColor: theme.goldLight,
    backgroundColor: '#6E4220CC',
    shadowColor: theme.goldLight,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  name: { color: theme.text, fontWeight: '700', fontSize: 13 },
  dots: { flexDirection: 'row', gap: 3, flexWrap: 'wrap', maxWidth: 110 },
  dot: { width: 9, height: 9, borderRadius: 5, borderWidth: 1.5, backgroundColor: '#00000044' },
  sub: { color: theme.textDim, fontSize: 10 },
});
