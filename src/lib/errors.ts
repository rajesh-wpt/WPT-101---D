// Every message the user can see (Design File v1.0, section 10).
// Never show any other error text to users.
export const MSG = {
  badEmail: 'Enter a valid email',
  shortPassword: 'Password must be at least 6 characters',
  emailUsed: 'This email already has an account',
  wrongLogin: 'Wrong email or password',
  offlineSave: "Not saved — you're offline. Keep this note open",
  saveFailed: "Couldn't save. Try again",
  offlineAdd: "Couldn't add — you're offline",
  listFull: 'This list is full',
  guestLimit: "You've reached the limit for this list",
  notShared: 'This list is no longer shared',
  connectFailed: "Couldn't connect. Try again",
};

export type ServerCode =
  | 'LIST_FULL'
  | 'GUEST_LIMIT'
  | 'NOT_SHARED'
  | 'NOT_CHECKLIST'
  | 'NOT_ALLOWED'
  | 'NOT_SIGNED_IN'
  | 'BAD_NAME'
  | 'BAD_TEXT';

const SERVER_CODES: ServerCode[] = [
  'LIST_FULL',
  'GUEST_LIMIT',
  'NOT_SHARED',
  'NOT_CHECKLIST',
  'NOT_ALLOWED',
  'NOT_SIGNED_IN',
  'BAD_NAME',
  'BAD_TEXT',
];

function textOf(err: unknown): string {
  if (!err) return '';
  if (typeof err === 'string') return err;
  if (typeof err === 'object') {
    const e = err as { message?: unknown; code?: unknown };
    return `${String(e.message ?? '')} ${String(e.code ?? '')}`;
  }
  return String(err);
}

export function serverCode(err: unknown): ServerCode | null {
  const text = textOf(err);
  return SERVER_CODES.find((c) => text.includes(c)) ?? null;
}

export function isNetworkError(err: unknown): boolean {
  const t = textOf(err).toLowerCase();
  return (
    t.includes('failed to fetch') ||
    t.includes('network request failed') ||
    t.includes('networkerror') ||
    t.includes('load failed') ||
    t.includes('fetch failed') ||
    t.includes('authretryablefetcherror')
  );
}

// Login / sign-up errors
export function authErrorMessage(err: unknown): string {
  const t = textOf(err).toLowerCase();
  if (isNetworkError(err)) return MSG.connectFailed;
  if (t.includes('invalid login credentials')) return MSG.wrongLogin;
  if (t.includes('already registered') || t.includes('already been registered') || t.includes('user_already_exists')) {
    return MSG.emailUsed;
  }
  if (t.includes('password')) return MSG.shortPassword;
  if (t.includes('email')) return MSG.badEmail;
  return MSG.connectFailed;
}

// Adding / ticking / removing checklist items
export function itemErrorMessage(err: unknown): string {
  const code = serverCode(err);
  if (code === 'LIST_FULL') return MSG.listFull;
  if (code === 'GUEST_LIMIT') return MSG.guestLimit;
  if (code === 'NOT_SHARED') return MSG.notShared;
  if (isNetworkError(err)) return MSG.offlineAdd;
  return MSG.saveFailed;
}