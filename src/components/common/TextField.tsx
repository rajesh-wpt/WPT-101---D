import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { colors, noWebOutline, radius } from '@/constants/theme';

type Props = Omit<TextInputProps, 'style'> & {
  label?: string;
  error?: string | null; // red text under the field
  style?: StyleProp<ViewStyle>;
};

export function TextField({ label, error, style, onFocus, onBlur, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={style}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.text2}
        {...inputProps}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, focused && styles.focused, !!error && styles.errorBorder, noWebOutline]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  focused: { borderWidth: 2, borderColor: colors.primary, paddingHorizontal: 13 },
  errorBorder: { borderWidth: 2, borderColor: colors.danger, paddingHorizontal: 13 },
  error: { color: colors.danger, fontSize: 13, marginTop: 4 },
});