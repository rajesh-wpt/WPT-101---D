import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WptFooter } from '@/components/web/WptFooter';
import { colors } from '@/constants/theme';
import { MSG } from '@/lib/errors';

function Page({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.middle}>{children}</View>
      <WptFooter />
    </SafeAreaView>
  );
}

// G5 · Loading
export function GuestLoading() {
  return (
    <Page>
      <ActivityIndicator size="large" color={colors.primary} />
    </Page>
  );
}

// G4 · Wrong code, sharing stopped, or list deleted
export function GuestNotShared() {
  return (
    <Page>
      <MaterialIcons name="lock-outline" size={44} color={colors.text2} />
      <Text style={styles.title}>{MSG.notShared}</Text>
    </Page>
  );
}

// No internet / could not connect
export function GuestError() {
  return (
    <Page>
      <MaterialIcons name="cloud-off" size={44} color={colors.text2} />
      <Text style={styles.title}>{MSG.connectFailed}</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center' },
});