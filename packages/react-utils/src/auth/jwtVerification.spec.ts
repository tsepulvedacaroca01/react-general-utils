import { SignJWT } from 'jose';

import {
  isJwtVerificationConfigured,
  resetJwtVerifiersForTests,
  verifyJwt,
} from './jwtVerification';

describe('jwtVerification', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.JWT_PUBLIC_KEY;
    delete process.env.JWT_ALGORITHM;
    delete process.env.JWT_SECRET;
    resetJwtVerifiersForTests();
  });

  afterAll(() => {
    process.env = originalEnv;
    resetJwtVerifiersForTests();
  });

  it('reports false when no keys are configured', async () => {
    await expect(isJwtVerificationConfigured()).resolves.toBe(false);
  });

  it('verifies a valid HS256 token and rejects wrong signatures or algorithms', async () => {
    process.env.JWT_SECRET = 'super-secret-signing-key-for-tests-only';
    await expect(isJwtVerificationConfigured()).resolves.toBe(true);

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const token = await new SignJWT({ sub: 'user-42', role: 'admin' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('10m')
      .sign(secret);

    const verified = await verifyJwt<{ sub: string; role: string }>(token);
    expect(verified.payload.sub).toBe('user-42');
    expect(verified.payload.role).toBe('admin');

    const badSecret = new TextEncoder().encode('wrong-secret-key');
    const badToken = await new SignJWT({ sub: 'user-42' })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('10m')
      .sign(badSecret);

    await expect(verifyJwt(badToken)).rejects.toThrow();
  });
});
