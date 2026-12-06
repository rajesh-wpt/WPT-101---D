import { useCallback, useEffect, useState } from 'react';

import { MSG } from '@/lib/errors';
import { supabase, WEB_URL } from '@/lib/supabase';

export function guestLink(code: string): string {
  return `${WEB_URL}/guest?code=${code}`;
}

// Opening the share screen turns sharing on (or shows the code it already has)
export function useSharing(noteId: string) {
  const [title, setTitle] = useState('');
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [titleResult, shareResult] = await Promise.all([
        supabase.from('notes').select('title').eq('id', noteId).maybeSingle(),
        supabase.rpc('start_sharing', { p_note_id: noteId }),
      ]);
      if (!active) return;
      if (titleResult.data) setTitle((titleResult.data as { title: string }).title);
      if (shareResult.error || !shareResult.data) {
        setError(MSG.connectFailed);
      } else {
        setCode(shareResult.data as string);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [noteId]);

  // Returns true when sharing is off
  const stop = useCallback(async (): Promise<boolean> => {
    const { error: stopError } = await supabase.rpc('stop_sharing', { p_note_id: noteId });
    if (stopError) {
      setError(MSG.connectFailed);
      return false;
    }
    setCode(null);
    return true;
  }, [noteId]);

  return { title, code, link: code ? guestLink(code) : null, loading, error, stop };
}