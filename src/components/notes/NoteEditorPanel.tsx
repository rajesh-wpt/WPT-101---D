import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ChecklistEditor } from '@/components/checklist/ChecklistEditor';
import { Banner } from '@/components/common/Banner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PopupMenu, type MenuItem } from '@/components/common/PopupMenu';
import { ColourPicker } from '@/components/notes/ColourPicker';
import { TextEditor, TitleInput } from '@/components/notes/TextEditor';
import { colors, noteColourHex } from '@/constants/theme';
import { useNote } from '@/hooks/useNote';
import { MSG } from '@/lib/errors';
import type { NoteType } from '@/types';

type Props = {
  id: string; // note id, or 'new'
  type?: NoteType; // only for a new note
  wide: boolean; // true = right side of the split view (projector sizes, no back arrow)
  onClosed: () => void; // go back / close the panel
  onIdChange?: (id: string) => void; // a new note got its real id
};

// The note editor used on phones (note screen) and on the web (right side)
export function NoteEditorPanel({ id, type = 'text', wide, onClosed, onIdChange }: Props) {
  const n = useNote(id, type);
  const [menuOpen, setMenuOpen] = useState(false);
  const [colourOpen, setColourOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (n.noteId && n.noteId !== id) onIdChange?.(n.noteId);
  }, [n.noteId, id, onIdChange]);

  const close = async () => {
    await n.flush();
    onClosed();
  };

  const openShare = async () => {
    try {
      await n.flush();
      const nid = await n.ensureCreated();
      router.push({ pathname: '/share/[id]', params: { id: nid } });
    } catch {
      // status banner already shows the problem
    }
  };

  const doDelete = async () => {
    setConfirmDelete(false);
    try {
      await n.remove();
      onClosed();
    } catch {
      // status banner already shows the problem
    }
  };

  if (n.loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const note = n.note;
  const background = noteColourHex(note?.colour ?? 'white');
  const isChecklist = (note?.type ?? type) === 'checklist';
  const canShare = !!n.noteId || (!!note && note.title.trim() !== '');

  const menuItems: MenuItem[] = [
    { label: note?.pinned ? 'Unpin' : 'Pin', icon: 'push-pin', onPress: () => n.setPinned(!note?.pinned) },
    { label: 'Colour', icon: 'palette', onPress: () => setColourOpen(true) },
    ...(isChecklist ? [{ label: 'Share', icon: 'share' as const, onPress: openShare, disabled: !canShare }] : []),
    { label: 'Delete', icon: 'delete-outline', onPress: () => setConfirmDelete(true), danger: true, dividerBefore: true },
  ];

  const statusText = n.status === 'saving' ? 'Saving…' : n.status === 'saved' ? 'Saved' : '';

  return (
    <KeyboardAvoidingView
      style={[styles.panel, { backgroundColor: background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.bar, wide && styles.barWide]}>
        {!wide ? (
          <Pressable onPress={close} style={styles.iconButton} accessibilityLabel="Back" hitSlop={4}>
            <MaterialIcons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
        ) : null}
        <Text style={[styles.status, n.status === 'saved' && styles.saved, wide && styles.statusWide]}>{statusText}</Text>
        <Pressable
          onPress={() => setMenuOpen(true)}
          style={styles.iconButton}
          accessibilityLabel="Note menu"
          disabled={!note || n.deletedElsewhere}>
          <MaterialIcons name="more-vert" size={24} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, wide && styles.contentWide]}
        keyboardShouldPersistTaps="handled">
        {n.status === 'offline' ? <Banner kind="warn" text={MSG.offlineSave} /> : null}
        {n.status === 'error' ? <Banner kind="error" text={MSG.saveFailed} /> : null}
        {n.loadFailed ? <Banner kind="error" text={MSG.connectFailed} /> : null}

        {note && !n.loadFailed ? (
          isChecklist ? (
            <>
              <TitleInput value={note.title} onChangeText={n.setTitle} projector={wide} autoFocus={id === 'new'} />
              <ChecklistEditor noteId={n.noteId} ensureCreated={n.ensureCreated} projector={wide} />
            </>
          ) : (
            <TextEditor
              title={note.title}
              body={note.body}
              onChangeTitle={n.setTitle}
              onChangeBody={n.setBody}
              projector={wide}
              autoFocusBody={id === 'new'}
            />
          )
        ) : null}
      </ScrollView>

      <PopupMenu visible={menuOpen} items={menuItems} onClose={() => setMenuOpen(false)} top={wide ? 120 : undefined} />

      <ColourPicker
        visible={colourOpen}
        value={note?.colour ?? 'white'}
        onSelect={n.setColour}
        onClose={() => setColourOpen(false)}
      />

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this note?"
        message="This can't be undone."
        cancelLabel="Cancel"
        buttons={[{ label: 'Delete', variant: 'danger', onPress: doDelete }]}
        onClose={() => setConfirmDelete(false)}
      />

      <ConfirmDialog
        visible={n.deletedElsewhere}
        title="This note was deleted"
        buttons={[{ label: 'OK', onPress: onClosed }]}
        onClose={onClosed}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  barWide: { backgroundColor: 'transparent', borderBottomWidth: 0, paddingHorizontal: 24 },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  status: { flex: 1, fontSize: 13, color: colors.text2, paddingHorizontal: 4 },
  statusWide: { textAlign: 'right', fontSize: 14 },
  saved: { color: colors.success },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 48 },
  contentWide: { paddingHorizontal: 40, paddingTop: 0 },
});
