import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, noWebOutline } from '@/constants/theme';

type Props = { value: string; onChangeText: (text: string) => void };

// P5 · Search bar with a clear (✕) button
export function SearchBar({ value, onChangeText }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.bar, focused && styles.focused]}>
      <MaterialIcons name="search" size={22} color={colors.text2} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search notes"
        placeholderTextColor={colors.text2}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, noWebOutline]}
        autoCorrect={false}
        returnKeyType="search"
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={12} accessibilityLabel="Clear search" style={styles.clear}>
          <MaterialIcons name="close" size={20} color={colors.text2} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
    marginBottom: 14,
  },
  focused: { borderWidth: 2, borderColor: colors.primary, paddingHorizontal: 13 },
  input: { flex: 1, fontSize: 15, color: colors.text, height: '100%' },
  clear: { padding: 2 },
});