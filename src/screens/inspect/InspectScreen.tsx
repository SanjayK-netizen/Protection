import { useMemo, useState } from 'react';
import type { UserContext } from '../../engine/types';
import { evaluateRisk } from '../../engine/riskRules';
import { parseUpiPayload } from '../../engine/upiParser';
import { PaymentCard } from '../../components/PaymentCard';
import { VerdictPanel } from '../../components/VerdictPanel';
import { historyStore, type HistoryRecord } from '../../study/history';
import { TrustedQrRegistryPanel } from '../../components/TrustedQrRegistryPanel';
import { CameraScanner } from '../../components/CameraScanner';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/textarea';
import GradientButton from '../../components/kokonutui/gradient-button';
import { Camera, ClipboardPaste, Trash2 } from 'lucide-react';

const contexts: UserContext[] = ['student', 'employee', 'shop_customer', 'merchant', 'general'];

interface InspectScreenProps {
  researchMode?: boolean;
}

function ruleName(id: number): string {
  return [
    'Payee name mismatch',
    'Unrecognized UPI handle',
    'Look-alike of a configured payee',
    'Deceptive direction wording',
    'Unusual amount',
    'Non-UPI / URL payload',
    'Urgency wording',
  ][id - 1];
}

export function InspectScreen({ researchMode = false }: InspectScreenProps) {
  const [payloadText, setPayloadText] = useState('');
  const [context, setContext] = useState<UserContext>('general');
  const [savedMessage, setSavedMessage] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [cameraScannedSuccess, setCameraScannedSuccess] = useState(false);

  const liveInspection = useMemo(() => {
    if (!payloadText.trim()) return null;
    const payload = parseUpiPayload(payloadText);
    return { payload, assessment: evaluateRisk(payload, {}, context) };
  }, [payloadText, context]);

  async function handlePasteFromClipboard() {
    try {
      setPasteError('');
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setPayloadText(text.trim());
        setSavedMessage('');
        setCameraScannedSuccess(false);
      } else {
        setPasteError('Clipboard is empty.');
      }
    } catch {
      setPasteError('Clipboard access denied. Please paste directly into the box.');
    }
  }

  function handleClear() {
    setPayloadText('');
    setSavedMessage('');
    setPasteError('');
    setCameraScannedSuccess(false);
  }

  function handleCameraScan(scannedData: string) {
    setPayloadText(scannedData);
    setSavedMessage('');
    setPasteError('');
    setCameraScannedSuccess(true);
  }

  function saveToHistory() {
    if (!liveInspection) return;
    const row: HistoryRecord = {
      participant_code: '',
      mode: 'qrshield',
      scenario_id: 'custom',
      ground_truth: '',
      decision: '',
      decision_correct: '',
      followed_recommended_check: null,
      time_to_decision_seconds: '',
      explanation_text: '',
      record_type: 'inspect',
      session_id: '',
      timestamp: new Date().toISOString(),
      context,
      engine_verdict: liveInspection.assessment.verdict,
      triggered_rules: liveInspection.assessment.triggeredRules.map(rule => rule.id),
      consent_given: null,
    };
    if (historyStore.append(row)) {
      setSavedMessage('Inspection saved to this browser’s local history.');
    } else {
      setSavedMessage('This inspection could not be saved.');
    }
  }

  return (
    <section className="workspace-screen">
      <header className="page-header">
        <div>
          <p className="eyebrow">Offline payload analysis</p>
          <h1>{researchMode ? 'Inspect a QR payload' : 'Check a QR'}</h1>
          <p>Scan a QR code or paste its contents to check for common warning signs. This check cannot tell whether a code is genuine.</p>
        </div>
        {liveInspection && (
          <div className="live-eval-pill inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800" title="Evaluating risk rules in this browser">
            <span className="live-eval-dot size-2 rounded-full bg-teal-600" />
            <span>Live analysis active</span>
          </div>
        )}
      </header>

      <CameraScanner
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleCameraScan}
      />

      <div className="inspect-layout">
        <section className="panel inspect-controls rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
          <div className="camera-action-card mb-1 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-teal-200 bg-teal-50/70 p-4">
            <div className="camera-action-info">
              <h3 className="text-sm font-semibold text-slate-950">Scan a QR code</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">Camera decoding happens locally in this browser.</p>
            </div>
            <GradientButton
              type="button"
              className="camera-scan-btn h-10 rounded-xl px-4"
              onClick={() => setIsScannerOpen(true)}
              icon={<Camera className="size-4" />}
            >
              Open camera
            </GradientButton>
          </div>

          {cameraScannedSuccess && (
            <div className="camera-scanned-banner flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
              <span className="font-semibold" aria-hidden="true">✓</span>
              QR code scanned successfully.
            </div>
          )}

          <h2 className="font-heading text-base font-semibold text-slate-950">Payment QR contents</h2>
          <div className="payload-action-bar flex flex-wrap items-center justify-between gap-3">
            <label className="field-label text-sm font-medium text-slate-700" htmlFor="payload-input">QR payload text</label>
            <div className="action-button-group flex gap-2">
              <Button type="button" variant="outline" size="sm" className="h-8 border-slate-300 bg-white text-slate-700 hover:bg-slate-50" onClick={handlePasteFromClipboard}>
                <ClipboardPaste aria-hidden="true" />
                Paste
              </Button>
              <Button type="button" variant="outline" size="sm" className="h-8 border-slate-300 bg-white text-slate-700 hover:bg-slate-50" onClick={handleClear}>
                <Trash2 aria-hidden="true" />
                Clear
              </Button>
            </div>
          </div>
          <Textarea
            id="payload-input"
            className="payload-input min-h-40 resize-y border-slate-300 bg-white font-mono text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus-visible:border-teal-600 focus-visible:ring-teal-600/20"
            value={payloadText}
            maxLength={2000}
            placeholder="Scan, paste, or type the contents of a QR code"
            onChange={event => {
              setPayloadText(event.target.value);
              setSavedMessage('');
              setCameraScannedSuccess(false);
            }}
          />
          {pasteError && (
            <Alert variant="destructive" className="border-rose-200 bg-rose-50 text-rose-800">
              <AlertDescription className="text-rose-800">{pasteError}</AlertDescription>
            </Alert>
          )}

          <div className="input-meta flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>{payloadText.length} / 2000 characters</span>
            {researchMode && <label className="font-medium text-slate-700" htmlFor="context-select">Context for amount guidance</label>}
          </div>
          {researchMode && (
            <select
              id="context-select"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              value={context}
              onChange={event => {
                setContext(event.target.value as UserContext);
                setSavedMessage('');
              }}
            >
              {contexts.map(item => (
                <option key={item} value={item}>{item.replace('_', ' ')}</option>
              ))}
            </select>
          )}
        </section>

        <section className="panel inspection-result rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
          <div className="panel-heading mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow text-xs font-semibold uppercase tracking-[0.12em] text-teal-700">Risk indicator check</p>
              <h2 className="font-heading text-lg font-semibold text-slate-950">Review the payment details</h2>
            </div>
          </div>
          {!liveInspection ? (
            <p className="empty-state rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">Scan a QR code or enter its payload to see payment details and risk indicators.</p>
          ) : (
            <>
              <PaymentCard payload={liveInspection.payload} />
              {researchMode && <TrustedQrRegistryPanel rawPayload={liveInspection.payload.raw} />}
              <VerdictPanel assessment={liveInspection.assessment} />
              <section className="rule-table-section my-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-heading text-sm font-semibold text-slate-900">Risk indicator details</h3>
                  <span className="text-xs text-slate-500">
                    Found: {liveInspection.assessment.triggeredRules.length} of 7
                  </span>
                </div>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr><th>Check</th><th>Status</th><th>Details</th></tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: 7 }, (_, index) => {
                        const ruleId = index + 1;
                        const rule = liveInspection.assessment.triggeredRules.find(item => item.id === ruleId);
                        return (
                          <tr key={ruleId} className={rule ? 'selected-row' : ''}>
                            <td><strong>R{ruleId}</strong> · {ruleName(ruleId)}</td>
                            <td>
                              <span className={`rule-status-badge ${rule ? `triggered-${rule.severity}` : 'pass'}`}>
                                {rule ? 'Review' : 'No indicator'}
                              </span>
                            </td>
                            <td>{rule?.reason ?? 'No indicator found for this check.'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
              {researchMode && (
                <div className="save-row mt-4 flex flex-wrap items-center gap-3">
                  <Button type="button" variant="outline" className="h-10 border-slate-300 bg-white px-4 text-slate-700 hover:bg-slate-50" onClick={saveToHistory}>
                    Save to history
                  </Button>
                  {savedMessage && <span className="text-sm text-slate-600" role="status">{savedMessage}</span>}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </section>
  );
}
