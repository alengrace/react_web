/**
 * Client-side JWT helpers. Decoding here is only for UX (knowing when the
 * session expires); the server always verifies the signature.
 */

const STORAGE_KEY = 'ods.auth.token';

const storage = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // e.g. storage disabled in private mode
  }
};

export function getStoredToken() {
  return storage()?.getItem(STORAGE_KEY) || null;
}

export function storeToken(token) {
  storage()?.setItem(STORAGE_KEY, token);
}

export function clearStoredToken() {
  storage()?.removeItem(STORAGE_KEY);
}

function base64UrlDecode(segment) {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(padded);
  // Handle UTF-8 characters (e.g. names with accents) correctly.
  const percentEncoded = Array.from(binary, (ch) => `%${ch.charCodeAt(0).toString(16).padStart(2, '0')}`).join('');
  return decodeURIComponent(percentEncoded);
}

export function decodeToken(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(base64UrlDecode(parts[1]));
  } catch {
    return null;
  }
}

/** Expiry as epoch milliseconds, or null when the token has no valid `exp`. */
export function getTokenExpiry(token) {
  const payload = decodeToken(token);
  return payload && typeof payload.exp === 'number' ? payload.exp * 1000 : null;
}

export function isTokenExpired(token, { now = Date.now(), skewMs = 30 * 1000 } = {}) {
  const expiry = getTokenExpiry(token);
  return expiry === null || expiry - skewMs <= now;
}
