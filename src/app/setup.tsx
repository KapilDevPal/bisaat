import Animated, { FadeIn, FadeInLeft, FadeInRight, FadeInUp, LinearTransition } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MODE_IMG, PIECE_IMG } from '../assets';
import { playSound } from '../audio/feedback';
import { avatarDef, AVATARS, BOT_AVATAR_BY_NAME } from '../collection';
import { Cowrie3D, LongDie3D } from '../components/DiceTray';
import { Avatar } from '../components/illustrations';
import { OptionCard, OptionRow } from '../components/OptionCard';
import { useProgress } from '../store/progress';
import { WoodPanel } from '../components/art';
import { Screen } from '../components/Screen';
import { Button, Section } from '../components/ui';
import { buildPlayers, createGame, makeConfig, makeRules, SeatSetup } from '../engine/rules';
import { Color, COLORS, DiceKind, Difficulty, GameMode, Ruleset } from '../engine/types';
import { useGame } from '../store/game';
import { useSettings } from '../store/settings';
import { BOT_NAMES, PIECE_COLORS, theme } from '../theme';

type SetupMode = Exclude<GameMode, 'challenge' | 'tournament'>;

interface Seat {
  kind: 'human' | 'bot';
  difficulty: Difficulty;
  name: string;
}

const DEFAULTS: Record<SetupMode, { ruleset: Ruleset; count: number; humans: number }> = {
  classic: { ruleset: 'classic', count: 2, humans: 1 },
  quick: { ruleset: 'quick', count: 2, humans: 1 },
  vsComputer: { ruleset: 'classic', count: 2, humans: 1 },
  local: { ruleset: 'classic', count: 2, humans: 4 },
  team: { ruleset: 'classic', count: 4, humans: 1 },
};

const TITLE_KEY: Record<SetupMode, string> = {
  classic: 'home.classic',
  quick: 'home.quick',
  vsComputer: 'home.vsComputer',
  local: 'home.local',
  team: 'home.team',
};

export default function Setup() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode = (params.mode && params.mode in DEFAULTS ? params.mode : 'classic') as SetupMode;
  const d = DEFAULTS[mode];
  const myName = useSettings((s) => s.name);
  const myAvatar = useProgress((s) => s.avatar);
  const start = useGame((s) => s.start);

  const [ruleset, setRuleset] = useState<Ruleset>(d.ruleset);
  const [dice, setDice] = useState<DiceKind>('pasa');
  const [count, setCount] = useState(d.count);
  const [twoColor, setTwoColor] = useState(d.ruleset === 'classic');
  const [seats, setSeats] = useState<Seat[]>(() =>
    [0, 1, 2, 3].map((i) => ({ kind: i < d.humans ? 'human' : 'bot', difficulty: 'medium', name: '' })),
  );

  const teams = mode === 'team';
  const active = seats.slice(0, count);
  const defaultName = (s: Seat, i: number) =>
    s.kind === 'bot' ? BOT_NAMES[i] : i === 0 ? myName || t('setup.you') : t('setup.player', { n: i + 1 });
  const preview = buildPlayers(
    active.map((s, i) => ({ ...s, name: defaultName(s, i) })),
    { teams, twoColor: count === 2 && twoColor },
  );

  const update = (i: number, patch: Partial<Seat>) =>
    setSeats((all) => all.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  const onStart = () => {
    const setup: SeatSetup[] = active.map((s, i) => ({
      kind: s.kind,
      difficulty: s.difficulty,
      name: s.name.trim() || defaultName(s, i),
    }));
    const players = buildPlayers(setup, { teams, twoColor: count === 2 && twoColor });
    start(createGame(makeConfig(mode, makeRules(ruleset, dice), players)));
    // First game: show how to play first, then go straight into the game.
    router.replace(useSettings.getState().seenGuide ? '/game' : '/guide?next=game');
  };

  const pieces = (colors: Color[], each: number, size = 16) => (
    <View style={styles.pieceRow}>
      {colors.flatMap((c) => Array.from({ length: each }, (_, k) => <Image key={`${c}${k}`} source={PIECE_IMG[c]} style={{ width: size, height: size, marginLeft: k ? -size * 0.35 : 0 }} />))}
    </View>
  );

  return (
    <Screen title={t(TITLE_KEY[mode])}>
      <View style={styles.columns}>
        {/* Left: how the game is played */}
        <View style={styles.leftCol}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Animated.View entering={FadeInLeft.delay(60).springify().damping(15)}>
              <Section dense title={t('setup.rules')}>
                <OptionRow>
                  <OptionCard
                    selected={ruleset === 'classic'}
                    onPress={() => setRuleset('classic')}
                    picture={<Image source={MODE_IMG.board} style={styles.pic} resizeMode="contain" />}
                    title={t('setup.classic')}
                    subtitle={t('setup.classicDesc')}
                  />
                  <OptionCard
                    selected={ruleset === 'quick'}
                    onPress={() => setRuleset('quick')}
                    picture={<Image source={MODE_IMG.stopwatch} style={styles.pic} resizeMode="contain" />}
                    title={t('setup.quick')}
                    subtitle={t('setup.quickDesc')}
                  />
                </OptionRow>
              </Section>
            </Animated.View>

            <Animated.View entering={FadeInLeft.delay(130).springify().damping(15)}>
              <Section dense title={t('setup.dice')}>
                <OptionRow>
                  <OptionCard
                    selected={dice === 'pasa'}
                    onPress={() => setDice('pasa')}
                    picture={
                      <View style={{ transform: [{ rotate: '-12deg' }] }}>
                        <LongDie3D value={5} w={50} />
                        <View style={{ marginTop: -10, marginLeft: 8 }}>
                          <LongDie3D value={2} w={50} />
                        </View>
                      </View>
                    }
                    title={t('setup.pasa')}
                    subtitle={t('setup.pasaDesc')}
                  />
                  <OptionCard
                    selected={dice === 'cowrie'}
                    onPress={() => setDice('cowrie')}
                    picture={
                      <View style={styles.pieceRow}>
                        <Cowrie3D up w={17} />
                        <View style={{ marginTop: 8 }}>
                          <Cowrie3D up={false} w={17} />
                        </View>
                        <Cowrie3D up w={17} />
                      </View>
                    }
                    title={t('setup.cowrie')}
                    subtitle={t('setup.cowrieDesc')}
                  />
                </OptionRow>
              </Section>
            </Animated.View>

            {!teams && (
              <Animated.View entering={FadeInLeft.delay(200).springify().damping(15)}>
                <Section dense title={t('setup.players')}>
                  <OptionRow>
                    {[2, 3, 4].map((n) => (
                      <OptionCard
                        key={n}
                        vertical
                        selected={count === n}
                        onPress={() => setCount(n)}
                        picture={pieces(COLORS.slice(0, n), 1, 18)}
                        title={String(n)}
                      />
                    ))}
                  </OptionRow>
                </Section>
              </Animated.View>
            )}

            {count === 2 && (
              <Animated.View entering={FadeInLeft.delay(270).springify().damping(15)}>
                <Section dense title={t('setup.style')}>
                  <OptionRow>
                    <OptionCard
                      selected={twoColor}
                      onPress={() => setTwoColor(true)}
                      picture={pieces(['red', 'yellow'], 2, 16)}
                      title={t('setup.traditional')}
                      subtitle={t('setup.traditionalDesc')}
                    />
                    <OptionCard
                      selected={!twoColor}
                      onPress={() => setTwoColor(false)}
                      picture={pieces(['red'], 2, 16)}
                      title={t('setup.simple')}
                      subtitle={t('setup.simpleDesc')}
                    />
                  </OptionRow>
                </Section>
              </Animated.View>
            )}
          </ScrollView>
          {/* Always in view, whatever the screen height. */}
          <Animated.View entering={FadeInUp.delay(250).springify().damping(14)} style={styles.startBar}>
            <Button label={t('setup.start')} icon="play" onPress={onStart} />
          </Animated.View>
        </View>

        {/* Right: who is playing */}
        <ScrollView style={styles.rightCol} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Section title={`${t('setup.players')} (${count})`}>
            {active.map((seat, i) => {
              const def =
                seat.kind === 'bot'
                  ? avatarDef(BOT_AVATAR_BY_NAME[BOT_NAMES[i]] ?? 'dev')
                  : i === 0
                    ? avatarDef(myAvatar)
                    : AVATARS[i % 4];
              const ring = PIECE_COLORS[preview[i].colors[0]].fill;
              return (
                <Animated.View key={i} entering={FadeInRight.delay(80 + i * 70).springify().damping(15)} layout={LinearTransition.springify()}>
                  <WoodPanel style={styles.seat} corners={false}>
                    <View style={styles.seatHead}>
                      <Avatar def={def} size={46} ring={ring} />
                      <View style={{ flex: 1, gap: 3 }}>
                        {seat.kind === 'human' ? (
                          <TextInput
                            value={seat.name}
                            onChangeText={(name) => update(i, { name })}
                            placeholder={defaultName(seat, i)}
                            placeholderTextColor={theme.textDim}
                            style={styles.nameInput}
                            maxLength={16}
                          />
                        ) : (
                          <Text style={styles.botName}>{defaultName(seat, i)}</Text>
                        )}
                        <View style={styles.pieceRow}>
                          {pieces(preview[i].colors, 1, 18)}
                          <Text style={styles.colorNames} numberOfLines={1}>
                            {preview[i].colors.map((c) => t(`colors.${c}`)).join(' + ')}
                            {teams ? `  ·  ${t('setup.team', { n: preview[i].team + 1 })}` : ''}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.kindRow}>
                      {(['human', 'bot'] as const).map((k) => (
                        <Pressable
                          key={k}
                          accessibilityRole="button"
                          accessibilityState={{ selected: seat.kind === k }}
                          onPress={() => {
                            playSound('tap');
                            update(i, { kind: k });
                          }}
                          style={[styles.kindPill, seat.kind === k && styles.kindPillOn]}
                        >
                          <Image source={k === 'human' ? MODE_IMG.people : MODE_IMG.robot} style={styles.kindIcon} resizeMode="contain" />
                          <Text style={[styles.kindText, seat.kind === k && { color: theme.ink }]}>{t(k === 'human' ? 'setup.human' : 'setup.computer')}</Text>
                        </Pressable>
                      ))}
                    </View>
                    {seat.kind === 'bot' && (
                      <Animated.View entering={FadeIn.duration(200)} style={styles.kindRow}>
                        {(['easy', 'medium', 'hard'] as const).map((v, lvl) => (
                          <Pressable
                            key={v}
                            accessibilityRole="button"
                            accessibilityState={{ selected: seat.difficulty === v }}
                            onPress={() => {
                              playSound('tap');
                              update(i, { difficulty: v });
                            }}
                            style={[styles.levelPill, seat.difficulty === v && styles.kindPillOn]}
                          >
                            <Text style={[styles.levelStars, seat.difficulty === v && { color: theme.ink }]}>{'★'.repeat(lvl + 1)}</Text>
                            <Text style={[styles.levelText, seat.difficulty === v && { color: theme.ink }]}>{t(`setup.${v}`)}</Text>
                          </Pressable>
                        ))}
                      </Animated.View>
                    )}
                  </WoodPanel>
                </Animated.View>
              );
            })}
          </Section>
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  columns: { flex: 1, flexDirection: 'row', gap: 14, paddingHorizontal: 12 },
  leftCol: { flex: 1.15 },
  rightCol: { flex: 1 },
  content: { paddingVertical: 8, paddingBottom: 14 },
  startBar: { paddingTop: 6, paddingBottom: 8 },
  pic: { width: 52, height: 40 },
  pieceRow: { flexDirection: 'row', alignItems: 'center' },
  seat: { padding: 10, gap: 8, marginBottom: 2 },
  seatHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameInput: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
    paddingVertical: 2,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  botName: { color: theme.text, fontSize: 16, fontWeight: '700' },
  colorNames: { color: theme.textDim, fontSize: 11, marginLeft: 6, flexShrink: 1 },
  kindRow: { flexDirection: 'row', gap: 6 },
  kindPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 5,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#8A5E2E',
    backgroundColor: '#2A170A',
  },
  kindPillOn: { backgroundColor: theme.gold, borderColor: theme.goldLight },
  kindIcon: { width: 26, height: 20 },
  kindText: { color: theme.goldLight, fontWeight: '700', fontSize: 13 },
  levelPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#8A5E2E',
    backgroundColor: '#2A170A',
  },
  levelStars: { color: theme.goldLight, fontSize: 11, letterSpacing: 1 },
  levelText: { color: theme.goldLight, fontWeight: '700', fontSize: 12 },
});
