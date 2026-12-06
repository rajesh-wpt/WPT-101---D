import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChecklistItem } from '@/components/checklist/ChecklistItem';
import { Banner } from '@/components/common/Banner';
import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/TextField';
import { GuestError, GuestLoading, GuestNotShared } from '@/components/guest/GuestStates';
import { WptFooter } from '@/components/web/WptFooter';
import { colors, LIMITS } from '@/constants/theme';
import { useGuestList } from '@/hooks/useGuestList';
import { MSG } from '@/lib/errors';

// Guest page: /guest?code=XXXXXXXX  (G1–G5). No login, works in any browser.
export default function GuestScreen() {
  const params = useLocalSearchParams<{ code?: string }>();
  const code = typeof params.code === 'string' ? params.code : '';
  const g = useGuestList(code);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  if (g.state === 'loading') return <GuestLoading />;
  if (g.state === 'not_shared') return <GuestNotShared />;
  if (g.state === 'error') return <GuestError />;

  const hasName = g.name.trim() !== '';
  const blocked = g.limitReached || g.full;
  const errorText = g.error ?? (g.full ? MSG.listFull : g.limitReached ? MSG.guestLimit : null);

  const add = async () => {
    if (!text.trim() || !hasName || blocked || busy) return;
    setBusy(true);
    const ok = await g.addItem(text);
    setBusy(false);
    if (ok) setText('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.column}>
            <Text style={styles.title}>{g.title.trim() ? g.title : 'Untitled'}</Text>
            <View style={styles.gap} />
            <Banner kind="info" text="Your name and items will be shown on screen" />

            <TextField
              label="Your name"
              value={g.name}
              onChangeText={g.setName}
              placeholder="e.g. Priya"
              maxLength={LIMITS.name}
              autoComplete="name"
              style={styles.field}
            />

            <View style={styles.addRow}>
              <TextField
                value={text}
                onChangeText={(t) => {
                  setText(t);
                  g.clearError();
                }}
                placeholder="Add an item"
                maxLength={LIMITS.item}
                onSubmitEditing={add}
                blurOnSubmit={false}
                editable={!blocked}
                style={styles.addInput}
              />
              <Button label="Add" onPress={add} loading={busy} disabled={!text.trim() || !hasName || blocked} />
            </View>
            {!hasName ? <Text style={styles.hint}>Type your name first</Text> : null}
            {hasName && errorText ? <Text style={styles.error}>{errorText}</Text> : null}

            {g.items.map((item) => (
              <ChecklistItem key={item.id} item={item} mode="guest" />
            ))}
          </View>
        </ScrollView>
        <WptFooter />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  scroll: { flexGrow: 1, alignItems: 'center', padding: 16 },
  column: { width: '100%', maxWidth: 560 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  gap: { height: 8 },
  field: { marginBottom: 14 },
  addRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  addInput: { flex: 1 },
  hint: { fontSize: 13, color: colors.text2, marginBottom: 10 },
  error: { fontSize: 13, color: colors.danger, marginBottom: 10 },
});