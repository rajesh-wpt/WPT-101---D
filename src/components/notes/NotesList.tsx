import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Banner } from '@/components/common/Banner';
import { SearchBar } from '@/components/notes/SearchBar';
import { colors, noteColourHex, radius } from '@/constants/theme';
import { useNotesList } from '@/hooks/useNotesList';
import type { NoteListItem } from '@/types';

// One note in the list (design 2.3)
export function NoteCard({ note, selected, onPress }: { note: NoteListItem; selected?: boolean; onPress: () => void }) {
  const hasTitle = note.title.trim() !== '';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: noteColourHex(note.colour) },
        selected && styles.selected,
        pressed && styles.pressed,
      ]}>
      <View style={styles.titleRow}>
        <Text style={[styles.title, !hasTitle && styles.untitled]} numberOfLines={1}>
          {hasTitle ? note.title : 'Untitled'}
        </Text>
        {note.pinned ? <MaterialIcons name="push-pin" size={16} color={colors.text2} /> : null}
        {note.type === 'checklist' ? <MaterialIcons name="checklist" size={16} color={colors.text2} /> : null}
      </View>
      {note.preview ? (
        <Text style={styles.preview} numberOfLines={1}>
          {note.preview}
        </Text>
      ) : null}
    </Pressable>
  );
}

type Props = {
  selectedId?: string | null;
  onOpen: (id: string) => void;
};

// Search + list + empty states (P3, P4, P5)
export function NotesList({ selectedId, onOpen }: Props) {
  const { notes, loading, error } = useNotesList();
  const [search, setSearch] = useState('');

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) =>
      n.type === 'text'
        ? n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
        : n.title.toLowerCase().includes(q),
    );
  }, [notes, search]);

  return (
    <View style={styles.wrap}>
      <SearchBar value={search} onChangeText={setSearch} />
      {error ? <Banner kind="error" text={error} /> : null}
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
      ) : notes.length === 0 ? (
        <View style={styles.empty}>
          <MaterialIcons name="sticky-note-2" size={44} color={colors.text2} />
          <Text style={styles.emptyText}>No notes yet. Tap + to add one</Text>
        </View>
      ) : shown.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No notes found</Text>
        </View>
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(n) => n.id}
          renderItem={({ item }) => (
            <NoteCard note={item} selected={item.id === selectedId} onPress={() => onOpen(item.id)} />
          )}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  selected: { borderWidth: 2, borderColor: colors.primary, paddingVertical: 11, paddingHorizontal: 13 },
  pressed: { opacity: 0.85 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.text },
  untitled: { color: colors.text2 },
  preview: { fontSize: 14, color: colors.text2, marginTop: 2 },
  spinner: { marginTop: 80 },
  empty: { alignItems: 'center', marginTop: 120, gap: 8 },
  emptyText: { fontSize: 16, color: colors.text2, textAlign: 'center' },
  listContent: { paddingBottom: 96 }, // room for the "+ New" button
});
