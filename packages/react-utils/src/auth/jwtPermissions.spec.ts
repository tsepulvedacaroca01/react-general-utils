import { deflateRawSync } from 'node:zlib';

import {
  decompressPermissions,
  getPermissionsFromToken,
  haveSamePermissions,
  isTokenExpired,
  resolvePermissionsClaim,
} from './jwtPermissions';

const PERMISSIONS = ['order_list', 'user_list', 'orders.view_order'];

const compress = (permissions: string[]) =>
  deflateRawSync(Buffer.from(JSON.stringify(permissions))).toString('base64url');

const tokenWith = (claims: Record<string, unknown>) => {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');

  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(claims)}.signature`;
};

const inSeconds = (seconds: number) => Math.floor(Date.now() / 1000) + seconds;

describe('decompressPermissions', () => {
  it('inflates a deflate-raw base64url permissions list', async () => {
    await expect(decompressPermissions(compress(PERMISSIONS))).resolves.toEqual(PERMISSIONS);
  });

  it('returns [] for unreadable input', async () => {
    await expect(decompressPermissions('not-a-valid-claim')).resolves.toEqual([]);
    await expect(decompressPermissions('')).resolves.toEqual([]);
  });
});

describe('resolvePermissionsClaim', () => {
  it('handles missing, plain array, and compressed claims', async () => {
    await expect(resolvePermissionsClaim(undefined)).resolves.toEqual([]);
    await expect(resolvePermissionsClaim(PERMISSIONS)).resolves.toEqual(PERMISSIONS);
    await expect(resolvePermissionsClaim(compress(PERMISSIONS))).resolves.toEqual(PERMISSIONS);
  });
});

describe('getPermissionsFromToken', () => {
  it('reads compressed, plain, and empty claims', async () => {
    await expect(getPermissionsFromToken(tokenWith({ permissions: compress(PERMISSIONS) }))).resolves.toEqual(
      PERMISSIONS,
    );
    await expect(getPermissionsFromToken(tokenWith({ permissions: PERMISSIONS }))).resolves.toEqual(PERMISSIONS);
    await expect(getPermissionsFromToken(tokenWith({ sub: '1' }))).resolves.toEqual([]);
  });

  it('returns null when the claim or token cannot be read', async () => {
    await expect(getPermissionsFromToken(tokenWith({ permissions: 'garbage' }))).resolves.toBeNull();
    await expect(getPermissionsFromToken(undefined)).resolves.toBeNull();
    await expect(getPermissionsFromToken(null)).resolves.toBeNull();
    await expect(getPermissionsFromToken('not.a.jwt')).resolves.toBeNull();
  });
});

describe('isTokenExpired', () => {
  it('detects active, expired, near-expiry, and malformed tokens', () => {
    expect(isTokenExpired(tokenWith({ exp: inSeconds(3600) }))).toBe(false);
    expect(isTokenExpired(tokenWith({ exp: inSeconds(-1) }))).toBe(true);
    expect(isTokenExpired(tokenWith({ exp: inSeconds(10) }))).toBe(true);
    expect(isTokenExpired(tokenWith({ exp: inSeconds(10) }), 0)).toBe(false);
    expect(isTokenExpired(undefined)).toBe(true);
    expect(isTokenExpired(null)).toBe(true);
    expect(isTokenExpired(tokenWith({ sub: '1' }))).toBe(true);
    expect(isTokenExpired('not.a.jwt')).toBe(true);
  });
});

describe('haveSamePermissions', () => {
  it('compares lists ignoring order and duplicates', () => {
    expect(haveSamePermissions(['a', 'b'], ['b', 'a'])).toBe(true);
    expect(haveSamePermissions(['a', 'a', 'b'], ['b', 'a'])).toBe(true);
    expect(haveSamePermissions(['a', 'b'], ['a'])).toBe(false);
    expect(haveSamePermissions(['a'], ['a', 'b'])).toBe(false);
    expect(haveSamePermissions(['a', 'b'], ['a', 'c'])).toBe(false);
    expect(haveSamePermissions([], [])).toBe(true);
  });
});
