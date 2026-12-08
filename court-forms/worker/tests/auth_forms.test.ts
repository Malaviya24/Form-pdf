import { describe, expect, it } from 'vitest';
import { constantTimeEqual, generateTempPassword, hashPassword, signJwt, verifyJwt, verifyPassword } from '../src/crypto';

describe('Court Forms Worker Crypto & Auth Primitives', () => {
  it('hashes and verifies passwords with per-user salt via PBKDF2 SHA-256', async () => {
    const a = await hashPassword('Gujarat@2026');
    const b = await hashPassword('Gujarat@2026');
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
    expect(await verifyPassword('Gujarat@2026', a.salt, a.hash)).toBe(true);
    expect(await verifyPassword('WrongPass123', a.salt, a.hash)).toBe(false);
  });

  it('signs and validates HMAC-SHA256 JWT tokens and rejects tampering', async () => {
    const secret = 'test-secret-court-forms-0123456789';
    const token = await signJwt({ sub: 'usr_1', kind: 'user', tv: 2, mobile: '9876543210' }, secret, 'court-forms', 3600);
    const parsed = await verifyJwt(token, secret, 'court-forms');
    expect(parsed?.sub).toBe('usr_1');
    expect(parsed?.tv).toBe(2);

    const tampered = `${token.slice(0, -4)}AAAA`;
    expect(await verifyJwt(tampered, secret, 'court-forms')).toBeNull();
    expect(await verifyJwt(token, secret, 'wrong-issuer')).toBeNull();
  });

  it('generates safe temporary passwords and performs constant-time equality', () => {
    const tmp = generateTempPassword(10);
    expect(tmp).toHaveLength(10);
    expect(constantTimeEqual('abc123', 'abc123')).toBe(true);
    expect(constantTimeEqual('abc123', 'abc124')).toBe(false);
  });
});
