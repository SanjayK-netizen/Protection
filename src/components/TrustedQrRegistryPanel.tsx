import { useEffect, useMemo, useState } from 'react';
import {
  checkTrustedQrPayload,
  createTrustedQrReference,
  loadTrustedQrReferences,
  saveTrustedQrReferences,
  type TrustedQrReference,
} from '../engine/trustedQrRegistry';

interface TrustedQrRegistryPanelProps {
  rawPayload: string;
}

export function TrustedQrRegistryPanel({ rawPayload }: TrustedQrRegistryPanelProps) {
  const [references, setReferences] = useState<TrustedQrReference[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const candidate = useMemo(() => createTrustedQrReference(rawPayload), [rawPayload]);
  const match = useMemo(
    () => checkTrustedQrPayload(rawPayload, references),
    [rawPayload, references],
  );

  useEffect(() => {
    try {
      setReferences(loadTrustedQrReferences(window.localStorage));
    } catch (loadError) {
      setLoadError(loadError instanceof Error ? loadError.message : 'Could not load the local reference list.');
    } finally {
      setLoaded(true);
    }
  }, []);

  function updateReferences(next: TrustedQrReference[]) {
    try {
      saveTrustedQrReferences(window.localStorage, next);
      setReferences(next);
      setError('');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save the local reference list.');
    }
  }

  function registerCurrentPayload() {
    if (!candidate) return;
    if (references.some(reference => reference.canonicalPayload === candidate.canonicalPayload)) return;
    updateReferences([...references, candidate]);
  }

  function removeReference(referenceToRemove: TrustedQrReference) {
    updateReferences(references.filter(
      reference => reference.canonicalPayload !== referenceToRemove.canonicalPayload,
    ));
  }

  const isRegistered = match.status === 'match';

  return (
    <section className="my-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 sm:p-5" aria-labelledby="registry-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Local reference demo</p>
          <h2 id="registry-heading" className="mt-1 font-heading text-base font-semibold text-slate-950">
            Registered reference comparison
          </h2>
        </div>
        <span className="rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-medium text-indigo-800">
          {loaded ? `${references.length} saved` : 'Loading'}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700">
        This compares the complete decoded UPI payload with references saved in this browser.
        Only register a QR after an authorized merchant or administrator has independently confirmed it.
      </p>

      {!loaded ? (
        <p className="mt-3 text-sm text-slate-600" role="status">Loading local references…</p>
      ) : loadError ? (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">
          The local reference check is unavailable: {loadError}
        </p>
      ) : match.status === 'invalid' ? (
        <p className="mt-3 rounded-lg bg-white px-3 py-2 text-sm text-slate-700" role="status">
          This payload is not a valid supported UPI payment QR, so it cannot be compared with the reference list.
        </p>
      ) : isRegistered ? (
        <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900" role="status">
          Exact payload match: this QR matches a reference saved here as {match.reference.payeeName} ({match.reference.payeeVpa}).
          This does not authenticate who saved that reference.
        </p>
      ) : (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
          No exact reference match. This means “not registered here,” not that the QR is fake.
        </p>
      )}

      {error && <p className="mt-3 text-sm text-rose-800" role="alert">{error}</p>}

      {loaded && !loadError && candidate && (
        <button
          type="button"
          className="mt-3 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm font-medium text-indigo-900 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={registerCurrentPayload}
          disabled={isRegistered}
        >
          {isRegistered ? 'Already in this reference list' : 'Register as a trusted reference'}
        </button>
      )}

      {loaded && !loadError && references.length > 0 && (
        <ul className="mt-4 divide-y divide-indigo-100 rounded-lg border border-indigo-100 bg-white">
          {references.map(reference => (
            <li
              key={reference.canonicalPayload}
              className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 text-sm"
            >
              <span className="text-slate-800">{reference.payeeName} · {reference.payeeVpa}</span>
              <button
                type="button"
                className="text-xs font-medium text-rose-700 underline underline-offset-2"
                onClick={() => removeReference(reference)}
                aria-label={`Remove ${reference.payeeName} (${reference.payeeVpa}) reference`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-xs leading-relaxed text-slate-600">
        Demo limitation: this browser-only list has no admin login, signature, or authoritative merchant connection.
        A matching copy also matches; a mismatch cannot by itself prove fraud.
      </p>
    </section>
  );
}
