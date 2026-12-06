import { authErrorMessage, MSG } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import { isValidEmail, isValidPassword } from '@/lib/validate';

// field = where the screen shows the message
export type AuthResult = { error: string | null; field: 'email' | 'password' | 'form' | null };

function check(email: string, password: string): AuthResult | null {
  if (!isValidEmail(email)) return { error: MSG.badEmail, field: 'email' };
  if (!isValidPassword(password)) return { error: MSG.shortPassword, field: 'password' };
  return null;
}

export async function signUp(email: string, password: string): Promise<AuthResult> {
  const bad = check(email, password);
  if (bad) return bad;
  try {
    const { error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (!error) return { error: null, field: null };
    const message = authErrorMessage(error);
    return { error: message, field: message === MSG.emailUsed || message === MSG.badEmail ? 'email' : 'form' };
  } catch (e) {
    return { error: authErrorMessage(e), field: 'form' };
  }
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  if (!isValidEmail(email)) return { error: MSG.badEmail, field: 'email' };
  try {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (!error) return { error: null, field: null };
    const message = authErrorMessage(error);
    return { error: message === MSG.connectFailed ? message : MSG.wrongLogin, field: 'form' };
  } catch (e) {
    return { error: authErrorMessage(e), field: 'form' };
  }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}