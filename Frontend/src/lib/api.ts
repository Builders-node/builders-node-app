// Normalize the base URL: strip trailing slashes and dots so a mistyped
// VITE_API_BASE_URL like "https://api.example.com/" or "...example.com."
// doesn't produce a broken request URL.
const API_BASE_URL = (process.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/[/.]+$/, '');

/** Error carrying the HTTP status so callers can react to 401/404 (e.g. stale session). */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const SESSION_KEYS = ['terminus_access_token', 'terminus_user_id', 'terminus_user_role', 'terminus_user_label'];

function clearSession() {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
}

/**
 * True if a JWT is expired (or unparseable). Used on boot to drop a dead session
 * before it triggers a broken authenticated request.
 */
export function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1] ?? ''));
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/**
 * `options.signal` is honoured, which is what lets React Query cancel a request
 * that's been superseded — a slow earlier response can no longer overwrite a
 * newer one (the directory search used to do exactly that).
 */
/**
 * A read that dies on the network ("Failed to fetch") is tried once more after
 * a short pause. The admin opens with a burst of parallel reads, and one of
 * them landing on an API instance that is still starting up used to leave a
 * permanent error banner over a page whose data was fine. Only GET is retried:
 * a write that failed mid-flight may already have happened.
 */
async function fetchWithRetry(url: string, init: RequestInit): Promise<Response> {
  const method = (init.method ?? 'GET').toUpperCase();
  try {
    return await fetch(url, init);
  } catch (caught) {
    const aborted = init.signal?.aborted || (caught instanceof DOMException && caught.name === 'AbortError');
    if (method !== 'GET' || aborted || !(caught instanceof TypeError)) throw caught;
    await new Promise((resolve) => setTimeout(resolve, 600));
    if (init.signal?.aborted) throw caught;
    return fetch(url, init);
  }
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('terminus_access_token');
  // `headers` after the spread, not before it: an options object carrying its
  // own headers used to replace this merged one wholesale, silently dropping
  // the Authorization header the line above just built.
  const init: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  };
  const response = await fetchWithRetry(`${API_BASE_URL}${path}`, init);

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    // A 401 on a request we *authenticated* means the session is dead/expired —
    // clear it and let the app react globally. (A 401 with no token is an
    // ordinary auth failure, e.g. wrong password, and must NOT force a logout.)
    if (response.status === 401 && token) {
      clearSession();
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    throw new ApiError(body.message ?? 'Request failed. Please try again.', response.status);
  }

  return response.json() as Promise<T>;
}

/**
 * The text to show for a failed request. A network failure surfaces as the
 * browser's bare "Failed to fetch", which says nothing about what broke, so it
 * gets the caller's own message (what we were trying to do) plus a hint.
 */
export function errorText(caught: unknown, fallback: string): string {
  if (caught instanceof ApiError) return caught.message;
  if (caught instanceof TypeError || (caught instanceof Error && /failed to fetch|load failed|networkerror/i.test(caught.message))) {
    return `${fallback} The server didn’t respond — check the connection and try again.`;
  }
  return caught instanceof Error && caught.message ? caught.message : fallback;
}
