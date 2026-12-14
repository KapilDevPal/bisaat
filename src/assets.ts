/** Artwork cut from the reference sheets by scripts/slice-assets.py. */
import { ImageSourcePropType } from 'react-native';
import { Color } from './engine/types';

export const IMG = {
  logo: require('../assets/images/logo.png'),
  dicePair: require('../assets/images/dice-pair.png'),
  diceGlow1: require('../assets/images/dice-glow-1.png'),
  diceGlow2: require('../assets/images/dice-glow-2.png'),
  trophy: require('../assets/images/trophy.png'),
  crown: require('../assets/images/crown.png'),
  star: require('../assets/images/star.png'),
  lotus: require('../assets/images/lotus.png'),
  ribbon: require('../assets/images/ribbon.png'),
  ring: require('../assets/images/ring.png'),
  arrow: require('../assets/images/arrow.png'),
  panel: require('../assets/images/panel.png'),
  storyCourt: require('../assets/images/story-court.png'),
  storyKings: require('../assets/images/story-kings.png'),
  skyline: require('../assets/images/skyline-border.png'),
  boardCorner: require('../assets/images/board-corner.png'),
  boardLotus: require('../assets/images/board-lotus.png'),
  boardMedallion: require('../assets/images/board-medallion.png'),
} satisfies Record<string, ImageSourcePropType>;

export const BACKGROUNDS = {
  day: require('../assets/images/bg-day.png'),
  hall: require('../assets/images/bg-hall.png'),
  night: require('../assets/images/bg-night.png'),
} satisfies Record<string, ImageSourcePropType>;
export type BackdropName = keyof typeof BACKGROUNDS;

export const PIECE_IMG: Record<Color, ImageSourcePropType> = {
  red: require('../assets/images/piece-red.png'),
  green: require('../assets/images/piece-green.png'),
  yellow: require('../assets/images/piece-yellow.png'),
  blue: require('../assets/images/piece-blue.png'),
};

/** Painted portraits; other avatars are drawn in code. */
export const AVATAR_IMG: Partial<Record<string, ImageSourcePropType>> = {
  arjun: require('../assets/images/avatar-arjun.png'),
  meera: require('../assets/images/avatar-meera.png'),
  dev: require('../assets/images/avatar-dev.png'),
  tara: require('../assets/images/avatar-tara.png'),
};

/** Painted round buttons for these icons. */
export const BUTTON_IMG: Partial<Record<string, ImageSourcePropType>> = {
  sound: require('../assets/images/btn-sound.png'),
  mute: require('../assets/images/btn-sound.png'),
  music: require('../assets/images/btn-music.png'),
  vibrate: require('../assets/images/btn-vibrate.png'),
  close: require('../assets/images/btn-close.png'),
};

export const MODE_IMG = {
  board: require('../assets/images/mode-classic.png'),
  stopwatch: require('../assets/images/mode-quick.png'),
  robot: require('../assets/images/mode-computer.png'),
  people: require('../assets/images/mode-local.png'),
  shield: require('../assets/images/mode-team.png'),
  star: require('../assets/images/mode-challenge.png'),
} satisfies Record<string, ImageSourcePropType>;
