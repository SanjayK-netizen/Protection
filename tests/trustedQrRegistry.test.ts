import { describe, expect, it } from 'vitest';
import {
  checkTrustedQrPayload,
  createTrustedQrReference,
  loadTrustedQrReferences,
  saveTrustedQrReferences,
  TRUSTED_QR_REGISTRY_STORAGE_KEY,
} from '../src/engine/trustedQrRegistry';

describe('trusted QR reference comparison', () => {
  const original = 'upi://pay?pa=shop@okaxis&pn=Campus%20Shop&am=50&cu=INR&tn=Books';

  it('matches the same complete payload even when parameter order differs', () => {
    const reference = createTrustedQrReference(original, '2026-01-01T00:00:00.000Z');
    if (!reference) throw new Error('Expected the valid UPI payload to be registrable.');

    const reordered = 'upi://pay?tn=Books&cu=INR&am=50&pn=Campus%20Shop&pa=shop%40okaxis';
    expect(checkTrustedQrPayload(reordered, [reference])).toEqual({
      status: 'match',
      reference,
    });
  });

  it('does not match when any decoded payment parameter differs', () => {
    const reference = createTrustedQrReference(original);
    if (!reference) throw new Error('Expected the valid UPI payload to be registrable.');
    expect(checkTrustedQrPayload(
      'upi://pay?pa=shop@okaxis&pn=Campus%20Shop&am=500&cu=INR&tn=Books',
      [reference],
    )).toEqual({ status: 'not-registered' });
  });

  it('does not allow invalid or unsupported payloads to be registered or matched', () => {
    const invalid = 'upi://pay?pa=shop@okaxis&pa=other@okaxis';
    expect(createTrustedQrReference(invalid)).toBeUndefined();
    expect(checkTrustedQrPayload(invalid, [])).toEqual({ status: 'invalid' });
    expect(checkTrustedQrPayload('https://example.com', [])).toEqual({ status: 'invalid' });
  });

  it('loads and saves references using the browser storage key', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const reference = createTrustedQrReference(original);
    if (!reference) throw new Error('Expected the valid UPI payload to be registrable.');

    saveTrustedQrReferences(storage, [reference]);

    expect(values.has(TRUSTED_QR_REGISTRY_STORAGE_KEY)).toBe(true);
    expect(loadTrustedQrReferences(storage)).toEqual([reference]);
  });

  it('surfaces corrupted browser registry data instead of treating it as empty', () => {
    const storage = {
      getItem: () => '{not json',
    };
    expect(() => loadTrustedQrReferences(storage)).toThrow('saved reference list is unreadable');
  });
});
