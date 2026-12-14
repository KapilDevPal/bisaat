import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useSettings } from '../store/settings';

const SOURCES = {
  dice: require('../../assets/sounds/dice.wav'),
  shells: require('../../assets/sounds/shells.wav'),
  step: require('../../assets/sounds/step.wav'),
  capture: require('../../assets/sounds/capture.wav'),
  home: require('../../assets/sounds/home.wav'),
  bonus: require('../../assets/sounds/bonus.wav'),
  win: require('../../assets/sounds/win.wav'),
  lose: require('../../assets/sounds/lose.wav'),
  pass: require('../../assets/sounds/pass.wav'),
  tap: require('../../assets/sounds/tap.wav'),
};

export type SoundName = keyof typeof SOURCES;

const players: Partial<Record<SoundName, AudioPlayer>> = {};

/** Create the players once, so the first sound plays without delay. */
export function preloadSounds() {
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  (Object.keys(SOURCES) as SoundName[]).forEach((name) => {
    if (!players[name]) players[name] = createAudioPlayer(SOURCES[name]);
  });
}

export function playSound(name: SoundName) {
  if (!useSettings.getState().sound) return;
  try {
    const p = players[name] ?? (players[name] = createAudioPlayer(SOURCES[name]));
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {
    // Sound is decoration; never let it break the game.
  }
}

let music: AudioPlayer | null = null;

/** Start or stop the background music loop. */
export function setMusic(on: boolean) {
  try {
    if (on) {
      if (!music) {
        music = createAudioPlayer(require('../../assets/sounds/music.wav'));
        music.loop = true;
        music.volume = 0.35;
      }
      music.play();
    } else music?.pause();
  } catch {
    // Music is decoration; never let it break the game.
  }
}

type HapticKind = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'select';

export function haptic(kind: HapticKind) {
  if (!useSettings.getState().haptics) return;
  const run = () => {
    switch (kind) {
      case 'light':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      case 'medium':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      case 'heavy':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      case 'success':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      case 'warning':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      case 'select':
        return Haptics.selectionAsync();
    }
  };
  run()?.catch(() => {});
}
