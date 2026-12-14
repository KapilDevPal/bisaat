import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LanguageSetting } from '../i18n';

export type Speed = 'slow' | 'normal' | 'fast';

/** Milliseconds per square when a piece walks. */
export const STEP_MS: Record<Speed, number> = { slow: 150, normal: 95, fast: 50 };
/** Pause before a computer player acts. */
export const BOT_DELAY: Record<Speed, number> = { slow: 1000, normal: 650, fast: 300 };

interface SettingsState {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  seenIntro: boolean;
  /** Has seen the how-to-play guide (shown before the first game). */
  seenGuide: boolean;
  language: LanguageSetting;
  speed: Speed;
  autoMove: boolean;
  name: string;
  set: (patch: Partial<Omit<SettingsState, 'set'>>) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      sound: true,
      music: true,
      haptics: true,
      seenIntro: false,
      seenGuide: false,
      language: 'system',
      speed: 'normal',
      autoMove: true,
      name: '',
      set: (patch) => set(patch),
    }),
    { name: 'chaupar-settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
