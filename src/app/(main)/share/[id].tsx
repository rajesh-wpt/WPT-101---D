import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Banner } from '@/components/common/Banner';
import { Button } from '@/components/common/Button';
import { colors, WIDE_BREAKPOINT } from '@/constants/theme';
import { useSharing } from '@/hooks/useSharing';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function ShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { title, code, link, loading, error, stop } = useSharing(id ?? '');
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_BREAKPOINT;
  const [copied, setCopied] = useState(false);
  const [stopping, setStopping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    if (!link) return;
    await Clipboard.setStringAsync(link);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const stopSharing = async () => {
    setStopping(true);
    const ok = await stop();
    setStopping(false);
    if (ok) goBack();
  };

  const listTitle = title.trim() ? title : 'Untitled';

  const qr = link ? (
    <View style={styles.qrBox}>
      <QRCode value={link} size={wide ? 330 : 210} quietZone={10} backgroundColor="#FFFFFF" color="#111111" />
    </View>
  ) : null;

  const info = (
    <View style={wide ? styles.infoWide : styles.info}>
      <Text style={[styles.listTitle, wide && styles.listTitleBig]}>{listTitle}</Text>
      <Text style={[styles.hint, wide && styles.hintBig]}>Scan to add to this list</Text>
      {code ? <Text style={[styles.code, wide && styles.codeBig]}>{code}</Text> : null}
      <View style={wide ? styles.buttonsRow : styles.buttons}>
        <Button label="Copy link" icon="content-copy" variant="secondary" onPress={copy} disabled={!link} fullWidth={!wide} />
        <Button
          label="Stop sharing"
          variant="dangerText"
          onPress={stopSharing}
          loading={stopping}
          disabled={!code}
          fullWidth={!wide}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={[styles.bar, wide && styles.barWide]}>
        <Pressable onPress={goBack} style={styles.iconButton} accessibilityLabel="Back">
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.barTitle}>Share</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.content, wide && styles.contentWide]}>
          {error ? <Banner kind="error" text={error} /> : null}
          {wide ? (
            <>
              {qr}
              {info}
            </>
          ) : (
            <>
              <Text style={styles.listTitle}>{listTitle}</Text>
              <Text style={styles.hint}>Scan to add to this list</Text>
              {qr}
              {code ? <Text style={styles.code}>{code}</Text> : null}
              <View style={styles.buttons}>
                <Button label="Copy link" icon="content-copy" variant="secondary" onPress={copy} disabled={!link} fullWidth />
                <Button label="Stop sharing" variant="dangerText" onPress={stopSharing} loading={stopping} disabled={!code} fullWidth />
              </View>
            </>
          )}
        </ScrollView>
      )}

      {copied ? (
        <View style={styles.toast} pointerEvents="none">
          <Text style={styles.toastText}>Link copied</Text>
        </View>
      ) : null}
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
  barWide: { height: 64, paddingHorizontal: 16 },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  barTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, alignItems: 'center' },
  contentWide: { flexGrow: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 60, padding: 32 },
  qrBox: { padding: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: '#FFFFFF', marginVertical: 12 },
  info: { alignItems: 'center' },
  infoWide: { maxWidth: 480 },
  listTitle: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center' },
  listTitleBig: { fontSize: 34, textAlign: 'left', marginBottom: 6 },
  hint: { fontSize: 13, color: colors.text2, textAlign: 'center' },
  hintBig: { fontSize: 22, textAlign: 'left', marginBottom: 18 },
  code: { fontSize: 20, fontWeight: '700', letterSpacing: 3, color: colors.text, fontFamily: 'monospace', marginBottom: 8 },
  codeBig: { fontSize: 36, marginBottom: 24 },
  buttons: { alignSelf: 'stretch', gap: 8, marginTop: 8 },
  buttonsRow: { flexDirection: 'row', gap: 12 },
  toast: {
    position: 'absolute',
    bottom: 28,
    alignSelf: 'center',
    backgroundColor: colors.toast,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  toastText: { color: '#FFFFFF', fontSize: 14 },
});
