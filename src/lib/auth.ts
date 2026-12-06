import { supabase } from './supabase';

export type AuthResult = { error: string | null; field: 'email' | 'password' | 'form' | null };

export async function signUp(email: string, password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (!error) return { error: null, field: null };
  return { error: error.message, field: 'form' };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (!error) return { error: null, field: null };
  return { error: error.message, field: 'form' };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}
