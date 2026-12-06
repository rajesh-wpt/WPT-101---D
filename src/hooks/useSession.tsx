import type { Session } from '@supabase/supabase-js';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

type SessionState = {
  loading: boolean; // true until the saved login has been read
  isOwner: boolean; // signed in with email + password (not a guest)
  userId: string | null;
  session: Session | null;
};

const initial: SessionState = { loading: true, isOwner: false, userId: null, session: null };

const SessionContext = createContext<SessionState>(initial);

function fromSession(session: Session | null): SessionState {
  return {
    loading: false,
    session,
    userId: session?.user.id ?? null,
    isOwner: !!session && !session.user.is_anonymous,
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(initial);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setState(fromSession(data.session));
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setState(fromSession(session));
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  return useContext(SessionContext);
}