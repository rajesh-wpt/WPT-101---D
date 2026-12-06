import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Banner } from '@/components/common/Banner';
import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/TextField';
import { CenteredCard } from '@/components/web/CenteredCard';
import { AppBrand } from '@/components/web/WptFooter';
import { colors } from '@/constants/theme';
import { signUp } from '@/lib/auth';

// P1 · Sign up. On success the app opens the notes list by itself.
export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    const result = await signUp(email, password);
    setBusy(false);
    if (result.field === 'email') setEmailError(result.error);
    if (result.field === 'password') setPasswordError(result.error);
    if (result.field === 'form') setFormError(result.error);
  };

  return (
    <CenteredCard>
      <AppBrand />
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.sub}>Your notes, live on phone and web.</Text>

      <TextField
        label="Email"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          setEmailError(null);
          setFormError(null);
        }}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={emailError}
        style={styles.field}
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setPasswordError(null);
          setFormError(null);
        }}
        placeholder="At least 6 characters"
        secureTextEntry
        autoCapitalize="none"
        error={passwordError}
        onSubmitEditing={submit}
        style={styles.field}
      />

      {formError ? <Banner kind="error" text={formError} /> : null}

      <Button
        label="Create account"
        onPress={submit}
        loading={busy}
        disabled={!email.trim() || !password}
        fullWidth
      />

      <Text style={styles.switch}>
        Already have an account?{' '}
        <Text style={styles.link} onPress={() => router.replace('/login')} accessibilityRole="link">
          Log in
        </Text>
      </Text>
    </CenteredCard>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: 4 },
  sub: { fontSize: 15, color: colors.text2, marginBottom: 20 },
  field: { marginBottom: 14 },
  switch: { fontSize: 13, color: colors.text2, textAlign: 'center', marginTop: 16 },
  link: { color: colors.primary, fontWeight: '600' },
});
