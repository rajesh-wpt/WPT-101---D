import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import type { ChecklistItem as Item } from '@/types';

type Props = {
  item: Item;
  mode: 'owner' | 'guest';
  projector?: boolean;
  onToggle?: () => void;
  onRemove?: () => void;
};

export function ChecklistItem({ item, mode, projector, onToggle, onRemove }: Props) {
  const owner = mode === 'owner';
  const box = (
    <MaterialIcons
      name={item.done ? 'check-box' : 'check-box-outline-blank'}
      size={projector ? 28 : 24}
      color={colors.text2}
    />
  );
  return (
    <View style={styles.row}>
      {owner ? (
        <Pressable
          onPress={onToggle}
          hitSlop={12}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.done }}
          style={styles.box}>
          {box}
        </Pressable>
      ) : (
        <View style={styles.box} accessibilityRole="checkbox" accessibilityState={{ checked: item.done, disabled: true }}>
          {box}
        </View>
      )}
      <View style={styles.texts}>
        <Text style={[styles.text, projector && styles.textBig, item.done && styles.done]}>{item.text}</Text>
        {item.added_by_name ? (
          <Text style={[styles.by, projector && styles.byBig]}>added by {item.added_by_name}</Text>
        ) : null}
      </View>
      {owner ? (
        <Pressable onPress={onRemove} hitSlop={12} accessibilityLabel="Remove item" style={styles.remove}>
          <MaterialIcons name="close" size={20} color={colors.text2} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  box: { paddingTop: 1 },
  texts: { flex: 1 },
  text: { fontSize: 16, color: colors.text },
  textBig: { fontSize: 20 },
  done: { textDecorationLine: 'line-through', color: colors.text2 },
  by: { fontSize: 12, color: colors.text2, marginTop: 2 },
  byBig: { fontSize: 14 },
  remove: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});
