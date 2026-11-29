import { QueryClientProvider } from '@tanstack/react-query';
import { Redirect, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastHost } from '@/components/ToastHost';
import { queryClient } from '@/data/library';
import { useSession } from '@/store/session';
import { colors } from '@/theme';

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
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="sign-in" />
            <Stack.Screen name="play/[type]/[id]" options={{ animation: 'fade', orientation: 'landscape' }} />
            <Stack.Screen name="title/[type]/[id]" />
          </Stack>
          <AuthGate />
          <ToastHost />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
