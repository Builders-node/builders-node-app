import { isTokenExpired } from './api';

/**
 * The stored session, as App.tsx keeps it in localStorage — for the pages that
 * live outside App (the server-rendered marketing routes), which need to know
 * who is signed in without owning the session themselves.
 *
 * Browser-only: call it from an effect, never during render, or the server
 * HTML and the first client render would disagree.
 */
const KEYS = ['terminus_access_token', 'terminus_user_id', 'terminus_user_role', 'terminus_user_label'];

export type StoredSession = { userId: string | null; role: string | null };

export function readSession(): StoredSession {
  const userId = localStorage.getItem('terminus_user_id');
  if (!userId || isTokenExpired(localStorage.getItem('terminus_access_token'))) {
    // Same as App's boot: a dead session is dropped, not carried around.
    KEYS.forEach((key) => localStorage.removeItem(key));
    return { userId: null, role: null };
  }
  return { userId, role: localStorage.getItem('terminus_user_role') };
}

export function storeUserId(userId: string | null) {
  if (userId) localStorage.setItem('terminus_user_id', userId);
  else KEYS.forEach((key) => localStorage.removeItem(key));
}

export function storeUserRole(role: string | null) {
  if (role) localStorage.setItem('terminus_user_role', role);
  else localStorage.removeItem('terminus_user_role');
}
