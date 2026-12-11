import { Doto_800ExtraBold } from '@expo-google-fonts/doto';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Redirect, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UndoBar } from '@/ui/kit';
import { queryClient } from '@/data/library';
import { useSession } from '@/store/session';
import { useSettingsLoaded } from '@/store/settings';
import { useTheme } from '@/ui/theme';
import { startIconSync } from '@/ui/theme/iconSync';

// Hold the splash until Inter and the saved theme are ready, so the first
// frame is already in the right font and colours.
SplashScreen.preventAutoHideAsync().catch(() => {});
startIconSync();

/** Signing in with a Zenith account comes first: syncing with Zenith Tracker is the point. */
function AuthGate() {
  const { hydrated, token } = useSession();
  const segments = useSegments();
  if (!hydrated) return null;
  const onSignIn = segments[0] === 'sign-in';
  if (!token && !onSignIn) return <Redirect href="/sign-in" />;
  if (token && onSignIn) return <Redirect href="/" />;
  return null;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Doto_800ExtraBold });
  const settingsLoaded = useSettingsLoaded();
  const ready = (fontsLoaded || !!fontError) && settingsLoaded;
  const { c } = useTheme();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.page }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.page } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="sign-in" />
            <Stack.Screen name="play/[type]/[id]" options={{ animation: 'fade', orientation: 'landscape' }} />
            <Stack.Screen name="title/[type]/[id]" />
          </Stack>
          <AuthGate />
          <UndoBar bottomOffset={72} />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
