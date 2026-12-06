import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

const EMAIL = 'contactus@whitepixeltechnologies.in';
const WEBSITE = 'www.whitepixeltechnologies.in';

// The real logo file must be at assets/images/wpt-logo.png
export function WptLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={require('@/assets/images/wpt-logo.png')}
      style={{ width: size, height: size, borderRadius: size * 0.2 }}
      resizeMode="contain"
      accessibilityLabel="White Pixel Technologies logo"
    />
  );
}

// Logo + app name, used on log in, sign up and About
export function AppBrand() {
  return (
    <View style={styles.brand}>
      <WptLogo size={40} />
      <Text style={styles.appName}>WPT 101 - D</Text>
    </View>
  );
}

export function WptFooter() {
  return (
    <View style={styles.footer}>
      <WptLogo size={28} />
      <View style={styles.texts}>
        <Text style={styles.company}>White Pixel Technologies</Text>
        <View style={styles.links}>
          <Pressable onPress={() => Linking.openURL(`mailto:${EMAIL}`)} accessibilityRole="link">
            <Text style={styles.link}>{EMAIL}</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(`https://${WEBSITE}`)} accessibilityRole="link">
            <Text style={styles.link}>{WEBSITE}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  appName: { fontSize: 24, fontWeight: '700', color: colors.text },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  texts: { flex: 1 },
  company: { fontSize: 14, fontWeight: '700', color: colors.text },
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 },
  link: { fontSize: 13, color: colors.text2, paddingVertical: 2 },
});
