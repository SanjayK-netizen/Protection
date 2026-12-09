import { parseUpiPayload } from './upiParser';

export interface TrustedQrReference {
  canonicalPayload: string;
  payeeName: string;
  payeeVpa: string;
  registeredAt: string;
}

export type TrustedQrMatch =
  | { status: 'invalid' }
  | { status: 'not-registered' }
  | { status: 'match'; reference: TrustedQrReference };

export const TRUSTED_QR_REGISTRY_STORAGE_KEY = 'qrshield.trusted-qr-registry.v1';

function canonicalizePayload(raw: string): string | undefined {
  const parsed = parseUpiPayload(raw);
  if (!parsed.isUpi || !parsed.pa || parsed.error || parsed.validationErrors?.length) {
    return undefined;
  }

  const query = raw.trim().slice(raw.trim().indexOf('?') + 1);
  const parameters = Array.from(new URLSearchParams(query).entries());
  parameters.sort(([keyA, valueA], [keyB, valueB]) => {
    if (keyA !== keyB) return keyA < keyB ? -1 : 1;
    if (valueA !== valueB) return valueA < valueB ? -1 : 1;
    return 0;
  });
  return JSON.stringify(parameters);
}

export function checkTrustedQrPayload(
  raw: string,
  references: TrustedQrReference[],
): TrustedQrMatch {
  const canonicalPayload = canonicalizePayload(raw);
  if (!canonicalPayload) return { status: 'invalid' };

  const reference = references.find(item => item.canonicalPayload === canonicalPayload);
  return reference
    ? { status: 'match', reference }
    : { status: 'not-registered' };
}

export function createTrustedQrReference(
  raw: string,
  registeredAt = new Date().toISOString(),
): TrustedQrReference | undefined {
  const canonicalPayload = canonicalizePayload(raw);
  if (!canonicalPayload) return undefined;

  const parsed = parseUpiPayload(raw);
  if (!parsed.pa) return undefined;
  return {
    canonicalPayload,
    payeeName: parsed.pn?.trim() || 'Name not provided',
    payeeVpa: parsed.pa,
    registeredAt,
  };
}

export function loadTrustedQrReferences(storage: Pick<Storage, 'getItem'>): TrustedQrReference[] {
  const stored = storage.getItem(TRUSTED_QR_REGISTRY_STORAGE_KEY);
  if (stored === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error('The saved reference list is unreadable. Clear the browser entry and try again.');
  }

  if (
    !Array.isArray(parsed) ||
    !parsed.every((item): item is TrustedQrReference =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.canonicalPayload === 'string' &&
      typeof item.payeeName === 'string' &&
      typeof item.payeeVpa === 'string' &&
      typeof item.registeredAt === 'string'
    )
  ) {
    throw new Error('The saved reference list has an invalid format. Clear the browser entry and try again.');
  }

  return parsed;
}

export function saveTrustedQrReferences(
  storage: Pick<Storage, 'setItem'>,
  references: TrustedQrReference[],
): void {
  storage.setItem(TRUSTED_QR_REGISTRY_STORAGE_KEY, JSON.stringify(references));
}
