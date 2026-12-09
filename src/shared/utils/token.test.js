import { decodeToken, getTokenExpiry, isTokenExpired } from './token';

const base64Url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
const makeToken = (payload) => `${base64Url({ alg: 'HS256', typ: 'JWT' })}.${base64Url(payload)}.signature`;

describe('token utils', () => {
  it('decodes the payload, including UTF-8 characters', () => {
    expect(decodeToken(makeToken({ sub: 'u1', name: 'José' }))).toEqual({ sub: 'u1', name: 'José' });
  });

  it('returns null for malformed tokens', () => {
    expect(decodeToken('not-a-jwt')).toBeNull();
    expect(decodeToken('a.!!!.c')).toBeNull();
    expect(decodeToken(undefined)).toBeNull();
  });

  it('reads expiry in milliseconds', () => {
    expect(getTokenExpiry(makeToken({ exp: 1000 }))).toBe(1000 * 1000);
  });

  it('treats tokens as expired within the clock-skew window', () => {
    const now = 1_700_000_000_000;
    const token = makeToken({ exp: (now + 10_000) / 1000 });
    expect(isTokenExpired(token, { now, skewMs: 0 })).toBe(false);
    expect(isTokenExpired(token, { now, skewMs: 30_000 })).toBe(true);
  });

  it('treats tokens without exp as expired', () => {
    expect(isTokenExpired(makeToken({ sub: 'u1' }))).toBe(true);
  });
});
