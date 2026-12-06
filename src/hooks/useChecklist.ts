import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { LIMITS } from '@/constants/theme';
import { isNetworkError, itemErrorMessage, MSG } from '@/lib/errors';
import { notifyNotesChanged } from '@/lib/events';
import { channelName, supabase } from '@/lib/supabase';
import type { ChecklistItem } from '@/types';

// Unticked items first (oldest first), then ticked items (oldest first)
export function sortItems(items: ChecklistItem[]): ChecklistItem[] {
  return [...items].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return a.created_at.localeCompare(b.created_at);
  });
}

// noteId is null for a new checklist that is not saved yet.
// ensureCreated saves the checklist first when the first item is added.
export function useChecklist(noteId: string | null, ensureCreated: () => Promise<string>) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const addedHere = useRef<Set<string>>(new Set());

  const upsert = useCallback((item: ChecklistItem) => {
    setItems((prev) => [...prev.filter((i) => i.id !== item.id), item]);
  }, []);

  useEffect(() => {
    if (!noteId) return;
    let active = true;

    const load = async () => {
      const { data, error: loadError } = await supabase
        .from('checklist_items')
        .select('*')
        .eq('note_id', noteId)
        .order('created_at');
      if (!active || loadError || !data) return;
      // Keep items this screen added while the list was loading
      setItems((prev) => {
        const byId = new Map((data as ChecklistItem[]).map((i) => [i.id, i]));
        for (const p of prev) if (!byId.has(p.id) && addedHere.current.has(p.id)) byId.set(p.id, p);
        return [...byId.values()];
      });
    };

    const channel = supabase
      .channel(channelName(`items-${noteId}`))
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'checklist_items', filter: `note_id=eq.${noteId}` },
        (payload) => upsert(payload.new as ChecklistItem),
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'checklist_items', filter: `note_id=eq.${noteId}` },
        (payload) => upsert(payload.new as ChecklistItem),
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'checklist_items' }, (payload) => {
        const id = (payload.old as { id?: string }).id;
        if (id) setItems((prev) => prev.filter((i) => i.id !== id));
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') load();
      });

    load();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [noteId, upsert]);

  // Returns true when the item was added
  const addItem = useCallback(
    async (text: string): Promise<boolean> => {
      const clean = text.trim();
      if (!clean) return false;
      if (items.length >= LIMITS.listItems) {
        setError(MSG.listFull);
        return false;
      }
      try {
        const nid = await ensureCreated();
        const { data, error: addError } = await supabase
          .from('checklist_items')
          .insert({ note_id: nid, text: clean.slice(0, LIMITS.item) })
          .select()
          .single();
        if (addError || !data) throw addError ?? new Error('add failed');
        addedHere.current.add((data as ChecklistItem).id);
        upsert(data as ChecklistItem);
        setError(null);
        notifyNotesChanged();
        return true;
      } catch (e) {
        setError(itemErrorMessage(e));
        return false;
      }
    },
    [ensureCreated, items.length, upsert],
  );

  const toggle = useCallback(
    async (itemId: string) => {
      const item = items.find((i) => i.id === itemId);
      if (!item) return;
      upsert({ ...item, done: !item.done });
      const { error: tickError } = await supabase.from('checklist_items').update({ done: !item.done }).eq('id', itemId);
      if (tickError) {
        upsert(item);
        setError(isNetworkError(tickError) ? MSG.offlineSave : MSG.saveFailed);
      } else {
        notifyNotesChanged();
      }
    },
    [items, upsert],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      const item = items.find((i) => i.id === itemId);
      if (!item) return;
      setItems((prev) => prev.filter((i) => i.id !== itemId));
      const { error: removeError } = await supabase.from('checklist_items').delete().eq('id', itemId);
      if (removeError) {
        upsert(item);
        setError(isNetworkError(removeError) ? MSG.offlineSave : MSG.saveFailed);
      } else {
        notifyNotesChanged();
      }
    },
    [items, upsert],
  );

  const clearError = useCallback(() => setError(null), []);
  const sorted = useMemo(() => sortItems(items), [items]);

  return { items: sorted, error, addItem, toggle, removeItem, clearError };
}