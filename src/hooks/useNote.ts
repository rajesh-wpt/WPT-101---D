import { useCallback, useEffect, useRef, useState } from 'react';

import type { NoteColour } from '@/constants/theme';
import { LIMITS } from '@/constants/theme';
import { isNetworkError } from '@/lib/errors';
import { notifyNotesChanged } from '@/lib/events';
import { channelName, supabase } from '@/lib/supabase';
import type { Note, NoteType, SaveStatus } from '@/types';

type Fields = { title: string; body: string; colour: NoteColour; pinned: boolean };

const SAVE_DELAY = 1000; // save 1 second after typing stops
const RETRY_DELAY = 5000; // offline: try again every 5 seconds

function blankNote(type: NoteType): Note {
  return {
    id: '',
    owner_id: '',
    type,
    title: '',
    body: '',
    colour: 'white',
    pinned: false,
    share_code: null,
    created_at: '',
    updated_at: '',
  };
}

function fieldsOf(n: Note): Fields {
  return { title: n.title, body: n.body, colour: n.colour, pinned: n.pinned };
}

function sameFields(a: Fields, b: Fields | null): boolean {
  return !!b && a.title === b.title && a.body === b.body && a.colour === b.colour && a.pinned === b.pinned;
}

function hasContent(n: Note): boolean {
  return n.title.trim() !== '' || n.body.trim() !== '';
}

// id = a note id, or 'new'. type is used only for a new note.
export function useNote(id: string, type: NoteType = 'text') {
  const isNew = id === 'new';
  const [note, setNote] = useState<Note | null>(isNew ? blankNote(type) : null);
  const [noteId, setNoteId] = useState<string | null>(isNew ? null : id);
  const [loading, setLoading] = useState(!isNew);
  const [loadFailed, setLoadFailed] = useState(false);
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [deletedElsewhere, setDeletedElsewhere] = useState(false);

  const noteRef = useRef<Note | null>(note); // what the user sees now
  const savedRef = useRef<Fields | null>(null); // what the database has
  const idRef = useRef<string | null>(noteId);
  const creatingRef = useRef<Promise<string> | null>(null);
  const savingRef = useRef(false);
  const againRef = useRef(false);
  const deletingRef = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveRef = useRef<() => Promise<void>>(async () => {});
  const mountedRef = useRef(true);

  const setLocal = useCallback((n: Note) => {
    noteRef.current = n;
    setNote(n);
  }, []);

  const clearTimers = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    if (retryTimer.current) clearTimeout(retryTimer.current);
    saveTimer.current = null;
    retryTimer.current = null;
  }, []);

  const isDirty = useCallback(() => {
    const local = noteRef.current;
    if (!local) return false;
    if (!idRef.current) return hasContent(local);
    return !sameFields(fieldsOf(local), savedRef.current);
  }, []);

  // Creates the note in the database (once) and returns its id
  const ensureCreated = useCallback(async (): Promise<string> => {
    if (idRef.current) return idRef.current;
    if (!creatingRef.current) {
      creatingRef.current = (async () => {
        const local = noteRef.current ?? blankNote(type);
        const snap = fieldsOf(local);
        const { data, error } = await supabase
          .from('notes')
          .insert({ type: local.type, ...snap })
          .select()
          .single();
        if (error || !data) {
          creatingRef.current = null;
          throw error ?? new Error('insert failed');
        }
        const created = data as Note;
        idRef.current = created.id;
        savedRef.current = snap;
        setNoteId(created.id);
        const current = noteRef.current ?? local;
        setLocal({ ...created, ...fieldsOf(current) });
        notifyNotesChanged();
        return created.id;
      })();
    }
    return creatingRef.current;
  }, [setLocal, type]);

  const save = useCallback(async () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    if (deletingRef.current || !isDirty()) return;
    if (savingRef.current) {
      againRef.current = true;
      return;
    }
    savingRef.current = true;
    setStatus('saving');
    try {
      const nid = await ensureCreated();
      const snap = fieldsOf(noteRef.current as Note);
      if (!sameFields(snap, savedRef.current)) {
        const { data, error } = await supabase.from('notes').update(snap).eq('id', nid).select().maybeSingle();
        if (error) throw error;
        savedRef.current = snap;
        notifyNotesChanged();
        if (data) {
          const current = noteRef.current as Note;
          setLocal({ ...current, updated_at: (data as Note).updated_at, share_code: (data as Note).share_code });
        }
      }
      if (retryTimer.current) clearTimeout(retryTimer.current);
      retryTimer.current = null;
      setStatus('saved');
    } catch (e) {
      setStatus(isNetworkError(e) ? 'offline' : 'error');
      if (retryTimer.current) clearTimeout(retryTimer.current);
      retryTimer.current = null;
      // Keep trying only while the note is open
      if (mountedRef.current) {
        retryTimer.current = setTimeout(() => {
          void saveRef.current();
        }, RETRY_DELAY);
      }
    } finally {
      savingRef.current = false;
      if (againRef.current) {
        againRef.current = false;
        void saveRef.current();
      }
    }
  }, [ensureCreated, isDirty, setLocal]);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const scheduleSave = useCallback((delay: number) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void saveRef.current();
    }, delay);
  }, []);

  const update = useCallback(
    (patch: Partial<Fields>, delay: number) => {
      const current = noteRef.current;
      if (!current || deletingRef.current) return;
      setLocal({ ...current, ...patch });
      // A new note is saved only after something is typed
      if (!idRef.current && !hasContent(noteRef.current as Note)) return;
      scheduleSave(delay);
    },
    [scheduleSave, setLocal],
  );

  const setTitle = useCallback((t: string) => update({ title: t.slice(0, LIMITS.title) }, SAVE_DELAY), [update]);
  const setBody = useCallback((b: string) => update({ body: b.slice(0, LIMITS.body) }, SAVE_DELAY), [update]);
  const setPinned = useCallback((p: boolean) => update({ pinned: p }, 0), [update]);
  const setColour = useCallback((c: NoteColour) => update({ colour: c }, 0), [update]);

  // Save straight away (used when leaving the note)
  const flush = useCallback(async () => {
    await saveRef.current();
  }, []);

  const remove = useCallback(async () => {
    deletingRef.current = true;
    clearTimers();
    const nid = idRef.current ?? (creatingRef.current ? await creatingRef.current.catch(() => null) : null);
    if (!nid) return;
    const { error } = await supabase.from('notes').delete().eq('id', nid);
    if (error) {
      deletingRef.current = false;
      setStatus(isNetworkError(error) ? 'offline' : 'error');
      throw error;
    }
    notifyNotesChanged();
  }, [clearTimers]);

  // Open an existing note
  useEffect(() => {
    if (isNew) return;
    let active = true;
    (async () => {
      const { data, error } = await supabase.from('notes').select('*').eq('id', id).maybeSingle();
      if (!active) return;
      if (error) {
        setLoadFailed(true);
      } else if (!data) {
        setDeletedElsewhere(true);
      } else {
        savedRef.current = fieldsOf(data as Note);
        setLocal(data as Note);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [id, isNew, setLocal]);

  // Live updates for this note
  useEffect(() => {
    if (!noteId) return;
    const channel = supabase
      .channel(channelName(`note-${noteId}`))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notes', filter: `id=eq.${noteId}` }, (payload) => {
        const remote = payload.new as Note;
        const current = noteRef.current;
        if (!current) return;
        // While the user is typing or a save is pending, keep their text (cursor never jumps)
        if (isDirty() || savingRef.current || saveTimer.current) {
          setLocal({ ...current, updated_at: remote.updated_at, share_code: remote.share_code });
          return;
        }
        savedRef.current = fieldsOf(remote);
        setLocal(remote);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'notes' }, (payload) => {
        if ((payload.old as { id?: string }).id === noteId && !deletingRef.current) {
          clearTimers();
          setDeletedElsewhere(true);
        }
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [noteId, isDirty, setLocal, clearTimers]);

  // Leaving the screen: save anything not saved yet
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (retryTimer.current) clearTimeout(retryTimer.current);
      void saveRef.current();
    };
  }, []);

  return {
    note,
    noteId,
    loading,
    loadFailed,
    status,
    deletedElsewhere,
    setTitle,
    setBody,
    setPinned,
    setColour,
    ensureCreated,
    flush,
    remove,
  };
}