import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/TextField';
import { ChecklistItem } from '@/components/checklist/ChecklistItem';
import { colors, LIMITS } from '@/constants/theme';
import { useChecklist } from '@/hooks/useChecklist';

type Props = {
  noteId: string | null;
  ensureCreated: () => Promise<string>;
  projector?: boolean;
};

export function ChecklistEditor({ noteId, ensureCreated, projector }: Props) {
  const { items, error, addItem, toggle, removeItem, clearError } = useChecklist(noteId, ensureCreated);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const add = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    const ok = await addItem(text);
    setBusy(false);
    if (ok) setText('');
  };

  return (
    <View>
      <View style={[styles.addRow, projector && styles.addRowBig]}>
        <TextField
          value={text}
          onChangeText={(t) => {
            setText(t);
            clearError();
          }}
          placeholder="Add an item"
          maxLength={LIMITS.item}
          onSubmitEditing={add}
          blurOnSubmit={false}
          returnKeyType="done"
          style={styles.addInput}
        />
        <Button label="Add" onPress={add} disabled={!text.trim()} loading={busy} />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {items.map((item) => (
        <ChecklistItem
          key={item.id}
          item={item}
          mode="owner"
          projector={projector}
          onToggle={() => toggle(item.id)}
          onRemove={() => removeItem(item.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  addRow: { flexDirection: 'row', gap: 8, marginTop: 6, marginBottom: 10 },
  addRowBig: { maxWidth: 620 },
  addInput: { flex: 1 },
  error: { color: colors.danger, fontSize: 13, marginTop: -4, marginBottom: 10 },
});
