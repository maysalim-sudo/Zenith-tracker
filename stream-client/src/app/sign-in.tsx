import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignIn } from '@/data/account';
import { colors, radius, space, type } from '@/theme';

/** Sign in with your Zenith account: the same one as Zenith Tracker. */
export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const signIn = useSignIn();
  const ready = email.trim().length > 3 && password.length > 0 && !signIn.isPending;

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.body}>
        <Text style={styles.brand}>ZENITH</Text>
        <Text style={styles.sub}>STREAMING</Text>
        <Text style={styles.lead}>Sign in with your Zenith account. Everything you watch syncs with Zenith Tracker.</Text>
        <TextInput
          style={styles.input}
          placeholder="Email or username"
          placeholderTextColor={colors.textFaint}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.textFaint}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={() => ready && signIn.mutate({ identifier: email.trim(), password })}
        />
        {signIn.error ? <Text style={styles.error}>{(signIn.error as Error).message}</Text> : null}
        <Pressable
          onPress={() => signIn.mutate({ identifier: email.trim(), password })}
          disabled={!ready}
          style={({ pressed }) => [styles.button, !ready && { opacity: 0.5 }, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
        >
          {signIn.isPending ? <ActivityIndicator color={colors.onPlay} /> : <Text style={styles.buttonText}>Sign in</Text>}
        </Pressable>
        <Text style={styles.hint}>No account yet? Create one in Zenith Tracker, then come back.</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, justifyContent: 'center', padding: space.xl, gap: space.md },
  brand: { color: colors.teal, fontSize: 34, fontWeight: '900', letterSpacing: 6 },
  sub: { color: colors.text, ...type.label, letterSpacing: 8, marginTop: -space.sm },
  lead: { color: colors.textMuted, ...type.body, marginVertical: space.lg },
  input: { height: 52, borderRadius: radius.md, backgroundColor: colors.surfaceRaised, color: colors.text, paddingHorizontal: space.lg, fontSize: 16 },
  error: { color: colors.danger, ...type.caption },
  button: { height: 52, borderRadius: radius.md, backgroundColor: colors.play, alignItems: 'center', justifyContent: 'center', marginTop: space.sm },
  buttonText: { color: colors.onPlay, ...type.strong, fontSize: 16 },
  hint: { color: colors.textFaint, ...type.caption, textAlign: 'center', marginTop: space.lg },
});
