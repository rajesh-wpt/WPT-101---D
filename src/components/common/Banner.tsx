import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/constants/theme';

type Kind = 'warn' | 'error' | 'info';

const look: Record<Kind, { bg: string; fg: string; icon: keyof typeof MaterialIcons.glyphMap }> = {
  warn: { bg: colors.warnBg, fg: colors.warnText, icon: 'cloud-off' },
  error: { bg: colors.dangerSoft, fg: colors.dangerText, icon: 'error-outline' },
  info: { bg: colors.primarySoft, fg: colors.infoText, icon: 'info-outline' },
};

export function Banner({ kind, text }: { kind: Kind; text: string }) {
  const l = look[kind];
  return (
    <View style={[styles.box, { backgroundColor: l.bg }]} accessibilityRole="alert">
      <MaterialIcons name={l.icon} size={18} color={l.fg} style={styles.icon} />
      <Text style={[styles.text, { color: l.fg }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', borderRadius: radius.input, padding: 12, gap: 8, marginBottom: 12 },
  icon: { marginTop: 1 },
  text: { flex: 1, fontSize: 14 },
});