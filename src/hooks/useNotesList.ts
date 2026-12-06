import { useEffect, useMemo, useState } from 'react';

import { MSG } from '@/lib/errors';
import { onNotesChanged } from '@/lib/events';
import { channelName, supabase } from '@/lib/supabase';
import { useSession } from '@/hooks/useSession';
import type { Note, NoteListItem } from '@/types';

type Row = Note & { checklist_items?: { text: string; done: boolean; created_at: string }[] };

const SELECT = '*, checklist_items(text, done, created_at)';

// Line shown under the title: first line of text, or first unticked item
function toListItem(row: Row): NoteListItem {
  const { checklist_items, ...note } = row;
  let preview = '';
  if (note.type === 'text') {
    preview = note.body.split('\n').find((line) => line.trim() !== '')?.trim() ?? '';
  } else {
    const first = (checklist_items ?? [])
      .filter((i) => !i.done)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
    preview = first?.text ?? '';
  }
  return { ...note, preview };
}

// Pinned first, then the most recently changed
function sortNotes(notes: NoteListItem[]): NoteListItem[] {
  return [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updated_at.localeCompare(a.updated_at);
  });
}

export function useNotesList() {
  const { userId } = useSession();
  const [notes, setNotes] = useState<NoteListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    const load = async () => {
      const { data, error: loadError } = await supabase.from('notes').select(SELECT).eq('owner_id', userId);
      if (!active) return;
      if (loadError) {
        setError(MSG.connectFailed);
      } else {
        setError(null);
        setNotes((data as Row[]).map(toListItem));
      }
      setLoading(false);
    };

    const upsert = (item: NoteListItem) =>
      setNotes((prev) => [...prev.filter((n) => n.id !== item.id), item]);

    // A note was added or changed somewhere: get it again with its first item
    const refreshOne = async (id: string) => {
      const { data } = await supabase.from('notes').select(SELECT).eq('id', id).eq('owner_id', userId).maybeSingle();
      if (active && data) upsert(toListItem(data as Row));
    };

    const channel = supabase
      .channel(channelName('notes-list'))
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notes', filter: `owner_id=eq.${userId}` },
        (payload) => refreshOne((payload.new as Note).id),
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'notes', filter: `owner_id=eq.${userId}` },
        (payload) => refreshOne((payload.new as Note).id),
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'notes' }, (payload) => {
        const id = (payload.old as { id?: string }).id;
        if (id) setNotes((prev) => prev.filter((n) => n.id !== id));
      })
      .subscribe((status) => {
        // Load again after every (re)connect, so nothing is missed
        if (status === 'SUBSCRIBED') load();
      });

    load();

    // This device changed something: reload (waits 300 ms so many changes = one reload)
    let reloadTimer: ReturnType<typeof setTimeout> | null = null;
    const stopListening = onNotesChanged(() => {
      if (reloadTimer) clearTimeout(reloadTimer);
      reloadTimer = setTimeout(load, 300);
    });

    return () => {
      active = false;
      if (reloadTimer) clearTimeout(reloadTimer);
      stopListening();
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const sorted = useMemo(() => sortNotes(notes), [notes]);
  return { notes: sorted, loading, error };
}