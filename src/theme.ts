import { Platform } from 'react-native';
import { Color } from './engine/types';

/** Carved rosewood, gold leaf and ivory: a royal game table. */
export const theme = {
  bg: '#24150C',
  bgRaised: '#3A2314',
  card: '#5A3519',
  cardPressed: '#6E4220',
  wood: '#6B3F1E',
  woodLight: '#93592C',
  woodDark: '#3F2410',
  border: '#B98A3E',
  cloth: '#5A3519',
  clothDark: '#3F2410',
  cell: '#F7EAC9',
  cellAlt: '#EEDCB2',
  safe: '#E7B54B',
  center: '#7A4A22',
  ink: '#2E1A0C',
  gold: '#E2AE48',
  goldLight: '#F8DA8E',
  goldDark: '#9C6B22',
  green: '#3E9B2E',
  greenLight: '#7BD25A',
  greenDark: '#1F5E15',
  ribbon: '#C0281F',
  ribbonDark: '#7E130E',
  parchment: '#F3DDA8',
  parchmentDark: '#C99A55',
  text: '#FCEFD2',
  textDim: '#D9BE93',
  success: '#7CC27A',
  danger: '#E26D5A',
  radius: 14,
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
};

export const PIECE_COLORS: Record<Color, { fill: string; light: string; dark: string; tint: string }> = {
  red: { fill: '#E2322B', light: '#FF9A8C', dark: '#8E1410', tint: '#E8574B' },
  green: { fill: '#34A83A', light: '#9BEA8E', dark: '#15611B', tint: '#4CB04A' },
  yellow: { fill: '#F5C21B', light: '#FFF0A0', dark: '#A67A06', tint: '#F2C431' },
  blue: { fill: '#1F63D8', light: '#8DB8FF', dark: '#0C3486', tint: '#3C78DC' },
};

export const BOT_NAMES = ['Raja', 'Rani', 'Mantri', 'Senapati'];
