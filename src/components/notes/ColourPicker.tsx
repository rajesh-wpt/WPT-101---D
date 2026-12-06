import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { colors, NOTE_COLOURS, radius, WIDE_BREAKPOINT, type NoteColour } from '@/constants/theme';

type Props = {
  visible: boolean;
  value: NoteColour;
  onSelect: (colour: NoteColour) => void;
  onClose: () => void;
};

// P10 · Bottom sheet on phones, small box in the middle on wide screens
export function ColourPicker({ visible, value, onSelect, onClose }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_BREAKPOINT;
  return (
    <Modal visible={visible} transparent animationType={wide ? 'fade' : 'slide'} onRequestClose={onClose}>
      <Pressable style={[styles.overlay, wide && styles.overlayWide]} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={[styles.sheet, wide && styles.box]} onPress={() => {}}>
          {!wide ? <View style={styles.grab} /> : null}
          <Text style={styles.heading}>Colour</Text>
          <View style={styles.row}>
            {NOTE_COLOURS.map((c) => {
              const selected = c.key === value;
              return (
                <Pressable
                  key={c.key}
                  accessibilityRole="button"
                  accessibilityLabel={c.label}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    onSelect(c.key);
                    onClose();
                  }}
                  style={styles.item}>
                  <View style={[styles.dot, { backgroundColor: c.hex }, selected && styles.dotSelected]}>
                    {selected ? <MaterialIcons name="check" size={20} color={colors.text} /> : null}
                  </View>
                  <Text style={styles.name}>{c.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  overlayWide: { justifyContent: 'center', alignItems: 'center' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: 18,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  box: { borderRadius: radius.dialog, width: 400, paddingBottom: 24 },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: 14 },
  heading: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  item: { alignItems: 'center', minWidth: 48 },
  dot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotSelected: { borderWidth: 3, borderColor: colors.primary },
  name: { fontSize: 11, color: colors.text2, marginTop: 4 },
});
