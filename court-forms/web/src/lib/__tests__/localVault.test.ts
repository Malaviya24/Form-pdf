import { describe, expect, it } from 'vitest';
import { decryptBytesWithPassphrase, encryptBytesWithPassphrase } from '../localVault';

describe('Court Forms Local AES-GCM Vault Encryption', () => {
  it('encrypts and decrypts PDF bytes with passphrase and rejects wrong passphrase', async () => {
    const sample = new TextEncoder().encode('%PDF-1.4 sample local court document');
    const packed = await encryptBytesWithPassphrase(sample, 'SecretPin@99');
    expect(packed).not.toContain('sample local court document');

    const restored = await decryptBytesWithPassphrase(packed, 'SecretPin@99');
    expect(new TextDecoder().decode(restored)).toBe('%PDF-1.4 sample local court document');

    await expect(decryptBytesWithPassphrase(packed, 'WrongPin')).rejects.toThrow();
  });
});
