import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text } from 'react-native';

import { Button, ErrorText, Field } from '../components/ui';
import {
  auth, createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword,
} from '../firebase';
import { authErrorMessage } from '../lib/auth';
import { colors } from '../theme';

const MIN_PASSWORD = 8;

export default function SignIn() {
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function run(job: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await job();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function submit() {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    if (isNew && password.length < MIN_PASSWORD)
      return setError(`Use at least ${MIN_PASSWORD} characters for the password.`);
    const signIn = isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
    void run(() => signIn(auth, email.trim(), password));
  }

  function resetPassword() {
    if (!email.trim()) return setError('Enter your email first.');
    void run(async () => {
      await sendPasswordResetEmail(auth, email.trim());
      // Same message either way, so this can't be used to find out who has an account.
      setInfo('If that email has an account, a reset link is on its way.');
    });
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.page}>
      <Text style={styles.title}>Expense Tracker</Text>
      <Text style={styles.subtitle}>{isNew ? 'Create your account' : 'Log in to continue'}</Text>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
      <Field
        label="Password" value={password} onChangeText={setPassword} secureTextEntry
        autoComplete={isNew ? 'new-password' : 'current-password'} onSubmitEditing={submit}
      />
      <ErrorText>{error}</ErrorText>
      {info && <Text style={styles.subtitle}>{info}</Text>}
      <Button title={isNew ? 'Sign up' : 'Log in'} onPress={submit} disabled={busy} />
      <Button
        kind="plain" title={isNew ? 'I already have an account' : 'Create an account'}
        onPress={() => { setIsNew(!isNew); setError(null); }}
      />
      {!isNew && <Button kind="plain" title="Forgot password?" onPress={resetPassword} disabled={busy} />}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { alignSelf: 'center', flex: 1, gap: 14, justifyContent: 'center', maxWidth: 440, padding: 24, width: '100%' },
  title: { color: colors.ink, fontSize: 30, fontWeight: '700' },
  subtitle: { color: colors.inkSoft, fontSize: 16 },
});
