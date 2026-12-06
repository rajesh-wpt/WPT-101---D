import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { colors, radius } from '@/constants/theme';

export type DialogButton = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'text' | 'danger';
};

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  buttons: DialogButton[];
  stacked?: boolean; // true = full-width buttons under each other
  cancelLabel?: string; // adds a Cancel text button (default: none)
  onClose: () => void; // tap outside or Cancel
};

// Use this for every question. Never use Alert.alert (it does nothing on the web).
export function ConfirmDialog({ visible, title, message, buttons, stacked, cancelLabel, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={styles.dialog} onPress={() => {}}>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : <View style={styles.gap} />}
          {stacked ? (
            <View style={styles.stack}>
              {buttons.map((b) => (
                <Button key={b.label} label={b.label} variant={b.variant ?? 'primary'} onPress={b.onPress} fullWidth />
              ))}
              {cancelLabel ? <Button label={cancelLabel} variant="text" onPress={onClose} /> : null}
            </View>
          ) : (
            <View style={styles.row}>
              {cancelLabel ? <Button label={cancelLabel} variant="text" onPress={onClose} /> : null}
              {buttons.map((b) => (
                <Button key={b.label} label={b.label} variant={b.variant ?? 'primary'} onPress={b.onPress} />
              ))}
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radius.dialog,
    paddingTop: 22,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: { fontSize: 19, fontWeight: '700', color: colors.text, marginBottom: 8 },
  message: { fontSize: 15, color: colors.text2, marginBottom: 16 },
  gap: { height: 8 },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 4 },
  stack: { gap: 10 },
});