/**
 * Thin fetch wrapper used by every feature's api.js.
 * - JSON in/out, Bearer token support, request timeout, typed errors.
 * - Isomorphic: the server sets an absolute baseURL; the browser uses relative URLs.
 */

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = network error / timeout
    this.details = details;
  }
}

const DEFAULT_TIMEOUT_MS = 10000;
let baseURL = '';

export function configureHttpClient(options = {}) {
  if (typeof options.baseURL === 'string') baseURL = options.baseURL.replace(/\/$/, '');
}

function buildQueryString(query) {
  if (!query) return '';
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.append(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function request(path, { method = 'GET', body, token, query, timeout = DEFAULT_TIMEOUT_MS } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  let response;
  try {
    response = await fetch(`${baseURL}${path}${buildQueryString(query)}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    const message =
      error.name === 'AbortError' ? 'The request timed out. Please try again.' : 'Network error. Check your connection.';
    throw new ApiError(message, 0);
  } finally {
    clearTimeout(timer);
  }

  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  const payload = response.status === 204 ? null : isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message = (payload && payload.error) || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload && payload.details);
  }
  return payload;
}

export const http = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
};
