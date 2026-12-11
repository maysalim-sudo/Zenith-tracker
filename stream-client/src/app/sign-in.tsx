import type React from 'react';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignIn, useSignUp } from '@/data/account';
import { useSettings } from '@/store/settings';
import { Button, Field, Segmented, Txt } from '@/ui/kit';
import { useTheme } from '@/ui/theme';
import { ZenithMark } from '@/ui/ZenithMark';

type Mode = 'signin' | 'signup';

/**
 * Sign in, or create a Zenith account right here: one account for every
 * Zenith app, whichever one you start with.
 */
export default function SignIn() {
  const t = useTheme();
  const { theme } = useSettings();
  const [mode, setMode] = useState<Mode>('signin');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const signIn = useSignIn();
  const signUp = useSignUp();
  const active = mode === 'signin' ? signIn : signUp;
  const ready =
    mode === 'signin'
      ? email.trim().length > 3 && password.length > 0
      : username.trim().length >= 3 && /\S+@\S+\.\S+/.test(email.trim()) && password.length >= 8;
  const submit = () => {
    if (!ready || active.isPending) return;
    if (mode === 'signin') signIn.mutate({ identifier: email.trim(), password });
    else signUp.mutate({ username: username.trim(), email: email.trim(), password });
  };
  const switchMode = (m: Mode) => {
    setMode(m);
    signIn.reset();
    signUp.reset();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.c.page }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: t.space.xxl, gap: t.space.lg, maxWidth: 480, width: '100%', alignSelf: 'center' }}
        >
          <View style={{ alignItems: 'center', gap: t.space.md, marginBottom: t.space.lg }}>
            <ZenithMark theme={theme} size={88} />
            <Txt variant="sectionTitle" color={t.c.accent} style={{ fontFamily: 'Doto_800ExtraBold', letterSpacing: 2 }} accessibilityRole="header" accessibilityLabel="Zenith Streaming">
              ZENITH STREAMING
            </Txt>
            <Txt variant="body" tone="secondary" center style={{ maxWidth: 320 }}>
              {mode === 'signin'
                ? 'Sign in with your Zenith account. What you watch syncs with Zenith Tracker.'
                : 'One Zenith account works in Zenith Streaming and Zenith Tracker, whichever you start with.'}
            </Txt>
          </View>
          <Segmented
            label="Sign in or create an account"
            value={mode}
            onChange={switchMode}
            options={[
              { value: 'signin', label: 'Sign in' },
              { value: 'signup', label: 'Create account' },
            ]}
          />
          {mode === 'signup' ? (
            <Field
              label="Username"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username-new"
              textContentType="username"
              returnKeyType="next"
              value={username}
              onChangeText={setUsername}
              onSubmitEditing={() => emailRef.current?.focus()}
            />
          ) : null}
          <Field
            ref={emailRef}
            label={mode === 'signin' ? 'Email or username' : 'Email'}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={mode === 'signin' ? 'username' : 'email'}
            textContentType={mode === 'signin' ? 'username' : 'emailAddress'}
            keyboardType="email-address"
            returnKeyType="next"
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <Field
            ref={passwordRef}
            label={mode === 'signin' ? 'Password' : 'Password (at least 8 characters)'}
            secureTextEntry
            autoComplete={mode === 'signin' ? 'password' : 'password-new'}
            textContentType={mode === 'signin' ? 'password' : 'newPassword'}
            returnKeyType="go"
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
          />
          {active.error ? (
            <Txt variant="bodySmall" tone="secondary" accessibilityRole="alert">
              {(active.error as Error).message}
            </Txt>
          ) : null}
          <Button
            variant="primary"
            label={mode === 'signin' ? 'Sign in' : 'Create account'}
            onPress={submit}
            disabled={!ready}
            loading={active.isPending}
            style={{ marginTop: t.space.sm }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
