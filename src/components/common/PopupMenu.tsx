import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius } from '@/constants/theme';

export type MenuItem = {
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
  dividerBefore?: boolean;
};

type Props = {
  visible: boolean;
  items: MenuItem[];
  onClose: () => void;
  top?: number; // distance from the top of the screen (default: just under the top bar)
};

export function PopupMenu({ visible, items, onClose, top }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose} accessibilityLabel="Close menu">
        <View style={[styles.menu, { top: top ?? insets.top + 60 }]}>
          {items.map((item) => (
            <View key={item.label}>
              {item.dividerBefore ? <View style={styles.divider} /> : null}
              <Pressable
                accessibilityRole="menuitem"
                disabled={item.disabled}
                onPress={() => {
                  onClose();
                  item.onPress();
                }}
                style={({ pressed }) => [styles.row, pressed && styles.pressed, item.disabled && styles.disabled]}>
                <MaterialIcons name={item.icon} size={22} color={item.danger ? colors.danger : colors.text} />
                <Text style={[styles.label, item.danger && { color: colors.danger }]}>{item.label}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  menu: {
    position: 'absolute',
    right: 12,
    width: 220,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  pressed: { backgroundColor: colors.bg },
  disabled: { opacity: 0.4 },
  label: { fontSize: 16, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
});