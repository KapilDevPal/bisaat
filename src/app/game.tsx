import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  LinearTransition,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { chooseMove } from '../ai/bot';
import { haptic, playSound } from '../audio/feedback';
import { CHALLENGES, challengeStatus, getChallenge, startChallenge, starsFor } from '../challenges/challenges';
import { describeChallenge } from '../challenges/describe';
import { startTournamentRound, TOURNAMENT, winReward } from '../collection';
import { SceneBackground, WoodPanel } from '../components/art';
import { Board } from '../components/Board';
import { DiceTray } from '../components/DiceTray';
import { Diya, RoundButton } from '../components/illustrations';
import { PlayerPanel } from '../components/PlayerPanel';
import { PauseModal, ResultAction, ResultModal } from '../components/ResultModal';
import { Button } from '../components/ui';
import { HOME, LOOP_END, walkIndices } from '../engine/board';
import { createGame, currentPlayer, legalMoves, winners } from '../engine/rules';
import { GameMode, GameState, Move } from '../engine/types';
import { useGame } from '../store/game';
import { useProgress } from '../store/progress';
import { BOT_DELAY, STEP_MS, useSettings } from '../store/settings';
import { BOT_NAMES, theme } from '../theme';

const TITLE_KEY: Record<GameMode, string> = {
  classic: 'home.classic',
  quick: 'home.quick',
  vsComputer: 'home.vsComputer',
  local: 'home.local',
  team: 'home.team',
  challenge: 'home.challenges',
  tournament: 'home.tournament',
};

function leave(finished: boolean) {
  if (router.canGoBack()) router.back();
  else router.replace('/');
  // Forget a finished game once we are off this screen, so Home does not offer to continue it.
  if (finished) setTimeout(() => useGame.getState().clear(), 400);
}

export default function GameScreen() {
  const { t } = useTranslation();
  const game = useGame((s) => s.game);
  if (!game) {
    return (
      <SafeAreaView style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <Button label={t('game.home')} icon="home" onPress={() => leave(false)} />
      </SafeAreaView>
    );
  }
  return <GameView game={game} />;
}

/** A fresh copy of the same game: same challenge, tournament round or settings. */
/** Gently breathes while `on`, to draw the eye to the next thing to do. */
function Breathe({ on, children }: { on: boolean; children: React.ReactNode }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = on ? withRepeat(withTiming(1, { duration: 750, easing: Easing.inOut(Easing.sin) }), -1, true) : withTiming(0, { duration: 150 });
  }, [on, t]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: 1 + t.value * 0.05 }] }));
  return <Animated.View style={anim}>{children}</Animated.View>;
}

function freshGame(g: GameState, you: string): GameState {
  const { challengeId, tournamentRound } = g.config;
  if (challengeId) return startChallenge(getChallenge(challengeId)!, you, (i) => BOT_NAMES[i % BOT_NAMES.length]);
  if (tournamentRound !== undefined) return startTournamentRound(tournamentRound, you, g.config.players[1].name);
  return createGame(g.config);
}

interface Outcome {
  won: boolean;
  coins?: number;
  stars?: number;
}

function GameView({ game }: { game: GameState }) {
  const { t } = useTranslation();
  const speed = useSettings((s) => s.speed);
  const autoMove = useSettings((s) => s.autoMove);
  const sound = useSettings((s) => s.sound);
  const setSettings = useSettings((s) => s.set);
  const myName = useSettings((s) => s.name);
  const canUndo = useGame((s) => s.undoState !== null);
  const stepMs = STEP_MS[speed];
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [rolling, setRolling] = useState(false);
  const rollingRef = useRef(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [paused, setPaused] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const busyUntil = useRef(0);
  const seenSeq = useRef(game.seq);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const you = myName || t('setup.you');
  const challenge = game.config.challengeId ? getChallenge(game.config.challengeId) : undefined;
  const round = game.config.tournamentRound;
  const status = challenge ? challengeStatus(challenge, game) : 'playing';
  const finished = game.phase === 'over' || status !== 'playing';
  const player = currentPlayer(game);
  const humanTurn = !finished && player.kind === 'human';

  const moves = useMemo(() => (finished ? [] : legalMoves(game)), [game, finished]);
  const playable = useMemo(() => new Set(moves.map((m) => m.dieIndex)), [moves]);
  const die = selected !== null && playable.has(selected) ? selected : (moves[0]?.dieIndex ?? null);
  const shown = humanTurn && !rolling ? moves.filter((m) => m.dieIndex === die) : [];

  const showToast = useCallback((text: string) => setToast({ id: Date.now() + Math.random(), text }), []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 1300);
    return () => clearTimeout(id);
  }, [toast]);

  const doThrow = useCallback(() => {
    const g = useGame.getState().game;
    if (!g || g.phase !== 'roll' || rollingRef.current) return;
    rollingRef.current = true;
    setRolling(true);
    playSound(g.config.rules.dice === 'pasa' ? 'dice' : 'shells');
    haptic('medium');
    later(() => {
      useGame.getState().roll();
      rollingRef.current = false;
      setRolling(false);
      setSelected(null);
    }, 650);
  }, [later]);

  // Sounds, vibration and messages for whatever just happened.
  useEffect(() => {
    if (game.seq === seenSeq.current) return;
    seenSeq.current = game.seq;
    let busy = 0;
    for (const e of game.events) {
      if (e.type === 'throw' && e.bonus) {
        playSound('bonus');
        later(() => showToast(t('game.extraThrow')), 0);
      } else if (e.type === 'noMoves') {
        later(() => playSound('pass'), 150);
        later(() => showToast(t('game.noMoves')), 0);
        busy = Math.max(busy, 1000);
      } else if (e.type === 'move') {
        const m = e.move;
        const steps = Math.max(1, walkIndices(m.from, m.to).length);
        const end = steps * stepMs;
        haptic('light');
        for (let i = 0; i < Math.min(steps, 30); i++) later(() => playSound('step'), i * stepMs);
        busy = Math.max(busy, end + 250);
        if (m.captures.length) {
          later(() => {
            playSound('capture');
            haptic('heavy');
            showToast(t('game.captured'));
          }, end);
          busy += 600;
        }
        if (m.to >= HOME) {
          later(() => {
            playSound('home');
            haptic('success');
            showToast(t('game.reachedHome'));
          }, end);
        }
      }
    }
    busyUntil.current = Date.now() + busy;
  }, [game, stepMs, later, showToast, t]);

  // Computer players.
  useEffect(() => {
    if (finished || rolling || paused || player.kind !== 'bot') return;
    const wait = Math.max(0, busyUntil.current - Date.now()) + BOT_DELAY[speed];
    const id = setTimeout(() => {
      const g = useGame.getState().game;
      if (!g || g.seq !== game.seq) return;
      if (g.phase === 'roll') doThrow();
      else {
        const m = chooseMove(g, currentPlayer(g).difficulty);
        if (m) useGame.getState().move(m);
      }
    }, wait);
    return () => clearTimeout(id);
  }, [game.seq, rolling, finished, paused, player.kind, speed, doThrow]);

  // Play the only possible move for a human, if they asked for that.
  useEffect(() => {
    if (!humanTurn || !autoMove || rolling || paused || game.phase !== 'move') return;
    const distinct = new Set(moves.map((m) => `${m.color}:${m.from}:${m.value}`));
    if (distinct.size !== 1) return;
    const wait = Math.max(0, busyUntil.current - Date.now()) + 400;
    const id = setTimeout(() => {
      const g = useGame.getState().game;
      if (g && g.seq === game.seq) useGame.getState().move(moves[0]);
    }, wait);
    return () => clearTimeout(id);
  }, [game.seq, game.phase, humanTurn, autoMove, rolling, paused, moves]);

  // Game over (or challenge decided): count it once, hand out rewards, then show the result.
  useEffect(() => {
    if (!finished) return; // restart() clears the old result
    const wait = Math.max(0, busyUntil.current - Date.now()) + 400;
    const id = setTimeout(() => {
      const g = useGame.getState().game;
      if (!g) return;
      const players = g.config.players;
      const humans = players.filter((p) => p.kind === 'human');
      const won = challenge ? challengeStatus(challenge, g) === 'won' : humans.length === 0 || winners(g).some((p) => p.kind === 'human');
      const result: Outcome = { won };
      if (!g.recorded) {
        const progress = useProgress.getState();
        const me = Math.max(0, players.findIndex((p) => p.kind === 'human'));
        let coins = 0;
        if (challenge) {
          if (won) {
            result.stars = starsFor(challenge, g);
            coins = progress.recordStars(challenge.id, result.stars) * 50;
          }
        } else if (round !== undefined) {
          if (won) {
            coins = TOURNAMENT[round].reward;
            if (round < TOURNAMENT.length - 1) progress.setTournamentRound(round + 1);
            else progress.winTournament();
          } else progress.setTournamentRound(0);
        } else if (won) {
          coins = winReward(players.filter((p) => p.kind === 'bot').map((p) => p.difficulty));
        }
        if (coins) progress.addCoins(coins);
        result.coins = coins;
        progress.recordGame({
          mode: g.config.mode,
          won,
          captures: g.stats[me].captures,
          lost: g.stats[me].lost,
          home: players[me].colors.reduce((n, c) => n + g.pieces[c]!.filter((i) => i >= HOME).length, 0),
        });
        useGame.getState().markRecorded();
      }
      setOutcome(result);
      playSound(won ? 'win' : 'lose');
      haptic(won ? 'success' : 'warning');
      setShowResult(true);
    }, wait);
    return () => clearTimeout(id);
  }, [finished, challenge, round]);

  const onMove = (m: Move) => {
    if (!humanTurn || rolling) return;
    haptic('select');
    useGame.getState().move(m);
  };

  const restart = (state: GameState) => {
    setShowResult(false);
    setOutcome(null);
    setPaused(false);
    setSelected(null);
    useGame.getState().start(state);
  };

  // Text beside the board.
  let hint = '';
  if (!finished) {
    if (player.kind === 'bot') hint = t('game.thinking', { name: player.name });
    else if (game.phase === 'roll') hint = t('game.yourTurn', { name: player.name });
    else hint = playable.size > 1 ? t('game.pickDie') : t('game.pickPiece');
    const waitingForCapture =
      humanTurn &&
      game.config.rules.requireCaptureToFinish &&
      !game.hasCaptured[game.current] &&
      player.colors.some((c) => game.pieces[c]!.some((i) => i >= LOOP_END - 8 && i <= LOOP_END));
    if (waitingForCapture) hint = t('game.needCapture');
  }

  // Result card.
  let result: { title: string; subtitle?: string; actions: ResultAction[] } | null = null;
  if (finished && outcome) {
    const w = winners(game);
    const humans = game.config.players.filter((p) => p.kind === 'human').length;
    const home: ResultAction = { label: t('game.home'), icon: 'home', variant: 'secondary', onPress: () => leave(true) };
    if (challenge) {
      const next = CHALLENGES[CHALLENGES.indexOf(challenge) + 1];
      const begin = (id: string) => restart(startChallenge(getChallenge(id)!, you, (i) => BOT_NAMES[i % BOT_NAMES.length]));
      result = {
        title: outcome.won ? t('challenges.success') : t('challenges.failed'),
        subtitle: t(`challenges.${challenge.id}`),
        actions: [
          ...(outcome.won && next ? [{ label: t('challenges.next'), icon: 'play' as const, onPress: () => begin(next.id) }] : []),
          { label: t('challenges.retry'), icon: 'restart', variant: outcome.won && next ? 'secondary' : 'primary', onPress: () => begin(challenge.id) },
          { ...home, label: t('challenges.list') },
        ],
      };
    } else if (round !== undefined) {
      const champion = outcome.won && round === TOURNAMENT.length - 1;
      result = {
        title: champion ? t('tournament.champion') : outcome.won ? t('game.youWin') : t('game.playerWins', { name: w[0]?.name ?? '' }),
        subtitle: outcome.won ? t(`tournament.r${round}`) : t('tournament.eliminated'),
        actions: [
          ...(outcome.won && !champion
            ? [{ label: t('game.nextRound'), icon: 'play' as const, onPress: () => restart(startTournamentRound(round + 1, you, BOT_NAMES[(round + 2) % 4])) }]
            : []),
          { ...home, label: t('tournament.title') },
        ],
      };
    } else {
      const teamGame = game.config.mode === 'team';
      const title =
        outcome.won && humans === 1 ? t('game.youWin') : teamGame ? t('game.teamWins', { n: (game.winnerTeam ?? 0) + 1 }) : t('game.playerWins', { name: w[0]?.name ?? '' });
      result = {
        title,
        subtitle: outcome.won ? t('game.wellPlayed') : t('game.betterLuck'),
        actions: [{ label: t('game.playAgain'), icon: 'restart', onPress: () => restart(createGame(game.config)) }, home],
      };
    }
  }

  const sideW = 196;
  const boardSize = Math.max(220, Math.min(height - insets.top - insets.bottom - 12, width - insets.left - insets.right - sideW * 2 - 16));
  const desc = challenge ? describeChallenge(challenge, t) : null;
  const canThrow = humanTurn && game.phase === 'roll' && !rolling && !paused;
  const n = game.config.players.length;
  const leftPlayers = Array.from({ length: Math.ceil(n / 2) }, (_, i) => i);
  const rightPlayers = Array.from({ length: n - leftPlayers.length }, (_, i) => i + leftPlayers.length);
  const title = challenge ? t(`challenges.${challenge.id}`) : round !== undefined ? t(`tournament.r${round}`) : t(TITLE_KEY[game.config.mode]);

  // The dice tray travels to whoever's turn it is, right under their card.
  const crowded = n > 2 && height < 460;
  const dieWidth = crowded ? 66 : 84;
  const turnPanel = finished ? null : (
    <Animated.View key={`turn-${game.current}`} entering={ZoomIn.springify().damping(15)} style={styles.turnWrap}>
      <View style={styles.pointer} />
      <WoodPanel style={styles.turnPanel} radius={16} corners={false}>
        {hint ? (
          <Animated.View key={hint} entering={FadeIn.duration(250)}>
            <Text style={styles.turnText} numberOfLines={2}>
              {hint}
            </Text>
          </Animated.View>
        ) : null}
        <View style={styles.velvet}>
          <DiceTray
            kind={game.config.rules.dice}
            lastThrow={game.lastThrow}
            used={game.used}
            rolling={rolling}
            selected={humanTurn ? die : null}
            playable={humanTurn ? playable : new Set()}
            onSelect={(i) => {
              haptic('select');
              setSelected(i);
            }}
            dieWidth={dieWidth}
          />
        </View>
        {humanTurn && game.phase === 'roll' && (
          <Breathe on={canThrow}>
            <Button label={t('game.throw')} icon="play" onPress={doThrow} disabled={!canThrow} style={{ minHeight: crowded ? 38 : 44 }} />
          </Breathe>
        )}
      </WoodPanel>
    </Animated.View>
  );
  const column = (indices: number[]) =>
    indices.map((i) => (
      <Animated.View key={i} layout={LinearTransition.springify().damping(16)} style={{ gap: 4 }}>
        <PlayerPanel game={game} indices={[i]} />
        {i === game.current && turnPanel}
      </Animated.View>
    ));

  return (
    <View style={styles.root}>
      <SceneBackground width={width} height={height} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        {/* Left: title and the first players */}
        <View style={[styles.side, { width: sideW }]}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {desc && (
            <Text style={styles.goal} numberOfLines={2}>
              {desc.goal}
              {desc.extras ? ` · ${desc.extras}` : ''}
            </Text>
          )}
          {column(leftPlayers)}
          <View style={{ flex: 1 }} />
          <View style={styles.cornerRow}>
            <RoundButton icon="help" label={t('guide.title')} onPress={() => router.push('/guide')} size={40} />
            <Diya size={44} />
          </View>
        </View>

        {/* Centre: the board */}
        <View style={styles.center}>
          <Animated.View entering={FadeIn.duration(500)} style={styles.boardShadow}>
            <Board game={game} size={boardSize} moves={shown} onMove={onMove} stepMs={stepMs} />
          </Animated.View>
          {toast && (
            <Animated.View key={toast.id} entering={FadeInUp.duration(220)} exiting={FadeOut.duration(250)} style={styles.toast}>
              <Text style={styles.toastText}>{toast.text}</Text>
            </Animated.View>
          )}
        </View>

        {/* Right: menu and the other players */}
        <View style={[styles.side, { width: sideW }]}>
          <View style={[styles.cornerRow, { justifyContent: 'flex-end' }]}>
            <RoundButton
              icon={sound ? 'sound' : 'mute'}
              label={t('settings.sound')}
              active={sound}
              onPress={() => setSettings({ sound: !sound })}
              size={40}
            />
            <RoundButton icon="pause" label={t('game.paused')} onPress={() => setPaused(true)} size={40} />
          </View>
          {column(rightPlayers)}
          <View style={{ flex: 1 }} />
          <View style={styles.cornerRow}>
            <Diya size={44} />
            <RoundButton icon="restart" label={t('game.undo')} onPress={() => useGame.getState().undo()} active={canUndo && humanTurn} size={40} />
          </View>
        </View>
      </SafeAreaView>

      <PauseModal
        visible={paused}
        onResume={() => setPaused(false)}
        onRestart={() => restart(freshGame(game, you))}
        onHome={() => {
          setPaused(false);
          leave(finished);
        }}
      />
      {result && outcome && (
        <ResultModal
          visible={showResult && finished}
          won={outcome.won}
          title={result.title}
          subtitle={result.subtitle}
          stars={outcome.stars}
          coins={outcome.coins}
          actions={result.actions}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  safe: { flex: 1, flexDirection: 'row', paddingHorizontal: 6, paddingVertical: 6 },
  side: { paddingHorizontal: 4, gap: 6 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  boardShadow: {
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.7,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 14,
  },
  title: { color: theme.goldLight, fontSize: 16, fontFamily: theme.serif, fontWeight: '700' },
  goal: { color: theme.gold, fontSize: 11 },
  turnWrap: { alignItems: 'center' },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: theme.gold,
  },
  turnPanel: { alignSelf: 'stretch', padding: 8, gap: 6 },
  turnText: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 14, textAlign: 'center' },
  velvet: {
    backgroundColor: '#4A120D',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.goldDark,
    paddingVertical: 6,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  cornerRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: theme.woodDark,
    borderColor: theme.gold,
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 22,
  },
  toastText: { color: theme.goldLight, fontSize: 20, fontWeight: '800', fontFamily: theme.serif },
});
