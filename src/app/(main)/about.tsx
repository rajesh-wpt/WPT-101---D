import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CenteredCard } from '@/components/web/CenteredCard';
import { AppBrand, WptFooter } from '@/components/web/WptFooter';
import { colors, WIDE_BREAKPOINT } from '@/constants/theme';

const ABOUT_TEXT =
  'A simple notes app. Your notes stay in sync on your phone and the web, and you can share a checklist with a QR code.';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

// P15 · About (phone) / centred card (wide screens)
export default function AboutScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_BREAKPOINT;

  if (wide) {
    return (
      <CenteredCard>
        <Pressable onPress={goBack} style={styles.backWide} accessibilityLabel="Back">
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <AppBrand />
        <Text style={styles.text}>{ABOUT_TEXT}</Text>
        <View style={styles.cardFooter}>
          <WptFooter />
        </View>
      </CenteredCard>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.bar}>
        <Pressable onPress={goBack} style={styles.iconButton} accessibilityLabel="Back">
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.barTitle}>About</Text>
      </View>
      <View style={styles.body}>
        <AppBrand />
        <Text style={styles.text}>{ABOUT_TEXT}</Text>
      </View>
      <WptFooter />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  bar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  barTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  body: { flex: 1, paddingHorizontal: 16, paddingTop: 24 },
  text: { fontSize: 16, lineHeight: 24, color: colors.text, marginBottom: 12 },
  backWide: { width: 48, height: 48, justifyContent: 'center', marginTop: -12, marginLeft: -12 },
  cardFooter: { marginTop: 16, marginHorizontal: -32, marginBottom: -32 },
});