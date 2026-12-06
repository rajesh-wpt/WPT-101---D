import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PopupMenu } from '@/components/common/PopupMenu';
import { NoteEditorPanel } from '@/components/notes/NoteEditorPanel';
import { NotesList } from '@/components/notes/NotesList';
import { SplitView } from '@/components/web/SplitView';
import { WptFooter, WptLogo } from '@/components/web/WptFooter';
import { colors, WIDE_BREAKPOINT } from '@/constants/theme';
import { signOut } from '@/lib/auth';
import type { NoteType } from '@/types';

type Open = { key: number; id: string; type: NoteType };

// Notes list (P3, P4) · on wide screens: split view (W1, W2)
export default function NotesScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_BREAKPOINT;
  const [open, setOpen] = useState<Open | null>(null);
  const [askType, setAskType] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const openNote = (id: string) => {
    if (wide) setOpen({ key: Date.now(), id, type: 'text' });
    else router.push(`/note/${id}`);
  };

  const newNote = (type: NoteType) => {
    setAskType(false);
    if (wide) setOpen({ key: Date.now(), id: 'new', type });
    else router.push(`/note/new?type=${type}`);
  };

  // A new note was saved: remember its id (same panel stays open)
  const onIdChange = useCallback((id: string) => {
    setOpen((o) => (o ? { ...o, id } : o));
  }, []);

  const topBar = (
    <View style={[styles.top, wide && styles.topWide]}>
      {wide ? <WptLogo size={28} /> : null}
      <Text style={styles.title}>Notes</Text>
      <Pressable onPress={() => setMenuOpen(true)} style={styles.iconButton} accessibilityLabel="Menu">
        <MaterialIcons name="more-vert" size={24} color={colors.text} />
      </Pressable>
    </View>
  );

  const list = (
    <View style={styles.listArea}>
      <NotesList selectedId={wide ? open?.id : null} onOpen={openNote} />
      <Pressable
        onPress={() => setAskType(true)}
        accessibilityRole="button"
        accessibilityLabel="+ New"
        style={({ pressed }) => [styles.fab, pressed && { backgroundColor: colors.primaryPressed }]}>
        <MaterialIcons name="add" size={22} color="#FFFFFF" />
        <Text style={styles.fabText}>New</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {wide ? (
        <SplitView
          top={topBar}
          list={list}
          footer={<WptFooter />}
          detail={
            open ? (
              <NoteEditorPanel
                key={open.key}
                id={open.id}
                type={open.type}
                wide
                onClosed={() => setOpen(null)}
                onIdChange={onIdChange}
              />
            ) : null
          }
        />
      ) : (
        <>
          {topBar}
          {list}
        </>
      )}

      <ConfirmDialog
        visible={askType}
        title="Text or Checklist?"
        stacked
        cancelLabel="Cancel"
        buttons={[
          { label: 'Text', onPress: () => newNote('text') },
          { label: 'Checklist', variant: 'secondary', onPress: () => newNote('checklist') },
        ]}
        onClose={() => setAskType(false)}
      />

      <PopupMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={[
          { label: 'About', icon: 'info-outline', onPress: () => router.push({ pathname: '/about' }) },
          { label: 'Log out', icon: 'logout', onPress: () => void signOut() },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  top: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 4,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topWide: { height: 64, paddingLeft: 24, paddingRight: 16 },
  title: { flex: 1, fontSize: 24, fontWeight: '700', color: colors.text },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  listArea: { flex: 1 },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 20,
    height: 56,
    borderRadius: 28,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
