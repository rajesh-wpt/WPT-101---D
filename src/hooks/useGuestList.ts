import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { LIMITS } from '@/constants/theme';
import { itemErrorMessage, serverCode } from '@/lib/errors';
import { channelName, supabase } from '@/lib/supabase';
import { sortItems } from '@/hooks/useChecklist';
import type { ChecklistItem } from '@/types';

const NAME_KEY = 'wpt101d_guest_name';

export type GuestState = 'loading' | 'ok' | 'not_shared' | 'error';

export function useGuestList(code: string) {
  const [state, setState] = useState<GuestState>('loading');
  const [title, setTitle] = useState('');
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [name, setNameState] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [myId, setMyId] = useState<string | null>(null);
  const [limitHit, setLimitHit] = useState(false);
  const noteIdRef = useRef<string | null>(null);

  const upsert = useCallback((item: ChecklistItem) => {
    setItems((prev) => [...prev.filter((i) => i.id !== item.id), item]);
  }, []);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    (async () => {
      const savedName = await AsyncStorage.getItem(NAME_KEY);
      if (active && savedName) setNameState(savedName);

      const clean = code.trim();
      if (!clean) {
        setState('not_shared');
        return;
      }

      // 1. Sign in as a guest (behind the scenes) if nobody is signed in
      const { data: sessionData } = await supabase.auth.getSession();
      let userId = sessionData.session?.user.id ?? null;
      if (!userId) {
        const { data, error: signInError } = await supabase.auth.signInAnonymously();
        if (signInError || !data.user) {
          if (active) setState('error');
          return;
        }
        userId = data.user.id;
      }
      if (!active) return;
      setMyId(userId);

      // 2. Join the shared list
      const { data: noteId, error: joinError } = await supabase.rpc('join_shared_list', { p_code: clean });
      if (!active) return;
      if (joinError || !noteId) {
        setState(serverCode(joinError) === 'NOT_SHARED' ? 'not_shared' : 'error');
        return;
      }
      noteIdRef.current = noteId as string;

      // 3. Load the title and items
      const load = async () => {
        const id = noteIdRef.current as string;
        const [noteResult, itemsResult] = await Promise.all([
          supabase.from('notes').select('title').eq('id', id).maybeSingle(),
          supabase.from('checklist_items').select('*').eq('note_id', id).order('created_at'),
        ]);
        if (!active) return;
        if (!noteResult.data) {
          setState('not_shared');
          return;
        }
        setTitle((noteResult.data as { title: string }).title);
        setItems((itemsResult.data as ChecklistItem[]) ?? []);
        setState('ok');
      };

      // 4. Live updates
      const id = noteIdRef.current;
      channel = supabase
        .channel(channelName(`guest-${id}`))
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notes', filter: `id=eq.${id}` }, (payload) => {
          setTitle((payload.new as { title: string }).title);
        })
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'notes' }, (payload) => {
          if ((payload.old as { id?: string }).id === id) setState('not_shared');
        })
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'checklist_items', filter: `note_id=eq.${id}` },
          (payload) => upsert(payload.new as ChecklistItem),
        )
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'checklist_items', filter: `note_id=eq.${id}` },
          (payload) => upsert(payload.new as ChecklistItem),
        )
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'checklist_items' }, (payload) => {
          const itemId = (payload.old as { id?: string }).id;
          if (itemId) setItems((prev) => prev.filter((i) => i.id !== itemId));
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') load();
        });

      await load();
    })();

    return () => {
      active = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [code, upsert]);

  const setName = useCallback((value: string) => {
    const next = value.slice(0, LIMITS.name);
    setNameState(next);
    void AsyncStorage.setItem(NAME_KEY, next);
  }, []);

  const myCount = useMemo(() => items.filter((i) => i.added_by === myId).length, [items, myId]);
  const limitReached = limitHit || myCount >= LIMITS.guestItems;
  const full = items.length >= LIMITS.listItems;

  // Returns true when the item was added
  const addItem = useCallback(
    async (text: string): Promise<boolean> => {
      const cleanText = text.trim();
      const cleanName = name.trim();
      if (!cleanText || !cleanName || !noteIdRef.current) return false;
      const { data, error: addError } = await supabase.rpc('add_shared_item', {
        p_code: code.trim(),
        p_name: cleanName,
        p_text: cleanText,
      });
      if (addError || !data) {
        const codeFound = serverCode(addError);
        if (codeFound === 'NOT_SHARED') {
          setState('not_shared');
        } else {
          if (codeFound === 'GUEST_LIMIT') setLimitHit(true);
          setError(itemErrorMessage(addError));
        }
        return false;
      }
      upsert({
        id: data as string,
        note_id: noteIdRef.current,
        text: cleanText.slice(0, LIMITS.item),
        done: false,
        added_by: myId ?? '',
        added_by_name: cleanName,
        created_at: new Date().toISOString(),
      });
      setError(null);
      return true;
    },
    [code, myId, name, upsert],
  );

  const clearError = useCallback(() => setError(null), []);
  const sorted = useMemo(() => sortItems(items), [items]);

  return { state, title, items: sorted, name, setName, error, clearError, addItem, limitReached, full };
}