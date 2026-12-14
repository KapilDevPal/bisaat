import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { preloadSounds, setMusic } from '../audio/feedback';
import i18n, { resolveLanguage } from '../i18n';
import { useHydrated } from '../store/hydration';
import { useSettings } from '../store/settings';
import { theme } from '../theme';

export default function RootLayout() {
  const hydrated = useHydrated();
  const language = useSettings((s) => s.language);
  const music = useSettings((s) => s.music);

  useEffect(() => {
    i18n.changeLanguage(resolveLanguage(language));
  }, [language]);

  useEffect(() => {
    preloadSounds();
  }, []);

  useEffect(() => {
    if (hydrated) setMusic(music);
  }, [hydrated, music]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar hidden />
      {hydrated ? (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg }, animation: 'fade' }}>
          <Stack.Screen name="game" options={{ gestureEnabled: false }} />
        </Stack>
      ) : (
        <View style={{ flex: 1, backgroundColor: theme.bg }} />
      )}
    </GestureHandlerRootView>
  );
}
