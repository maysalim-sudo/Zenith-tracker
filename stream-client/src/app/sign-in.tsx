import type React from 'react';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignIn } from '@/data/account';
import { useSettings } from '@/store/settings';
import { Button, Field, Txt } from '@/ui/kit';
import { useTheme, type ThemeName } from '@/ui/theme';

const LOGOS: Record<ThemeName, number> = {
  zenith: require('../../assets/icons/icon-zenith.png'),
  velvet: require('../../assets/icons/icon-velvet.png'),
  noir: require('../../assets/icons/icon-noir.png'),
};

/** Sign in with your Zenith account: the same one as Zenith Tracker. */
export default function SignIn() {
  const t = useTheme();
  const { theme } = useSettings();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const signIn = useSignIn();
  const ready = email.trim().length > 3 && password.length > 0;
  const submit = () => ready && !signIn.isPending && signIn.mutate({ identifier: email.trim(), password });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.c.page }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: t.space.xxl, gap: t.space.lg, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
          <View style={{ alignItems: 'center', gap: t.space.md, marginBottom: t.space.xxl }}>
            <Image source={LOGOS[theme]} style={{ width: 88, height: 88, borderRadius: t.radius.panel }} accessibilityIgnoresInvertColors />
            <Txt variant="sectionTitle" color={t.c.accent} style={{ fontFamily: 'Doto_800ExtraBold', letterSpacing: 2 }} accessibilityRole="header" accessibilityLabel="Zenith Streaming">
              ZENITH STREAMING
            </Txt>
            <Txt variant="body" tone="secondary" center style={{ maxWidth: 320 }}>
              Sign in with your Zenith account. What you watch syncs with Zenith Tracker.
            </Txt>
          </View>
          <Field
            label="Email or username"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            keyboardType="email-address"
            returnKeyType="next"
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <Field
            ref={passwordRef}
            label="Password"
            secureTextEntry
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
          />
          {signIn.error ? (
            <Txt variant="bodySmall" tone="secondary" accessibilityRole="alert">
              {(signIn.error as Error).message}
            </Txt>
          ) : null}
          <Button variant="primary" label="Sign in" onPress={submit} disabled={!ready} loading={signIn.isPending} style={{ marginTop: t.space.sm }} />
          <Txt variant="caption" tone="secondary" center>
            No account yet? Create one in Zenith Tracker, then come back.
          </Txt>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
