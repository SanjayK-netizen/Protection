import type { UserContext, RiskAssessment, ParsedUpiPayload } from '../../engine/types';
import type { ParticipantMode } from '../../study/assessment';
import { PaymentCard } from '../../components/PaymentCard';
import { VerdictPanel } from '../../components/VerdictPanel';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/textarea';
import GradientButton from '../../components/kokonutui/gradient-button';

export interface ScenarioDetails {
  id: string;
  title: string;
  description: string;
  context: UserContext;
  payload: ParsedUpiPayload;
}

interface ScenarioScreenProps {
  mode: ParticipantMode;
  scenario: ScenarioDetails;
  assessment?: RiskAssessment;
  paymentShown: boolean;
  onPay: () => void;
  onDontPay: () => void;
  onVerifyFirst: () => void;
  onContinue: () => void;
  explanationText?: string;
  onExplanationChange?: (text: string) => void;
  onEndSession?: () => void;
}

export function ScenarioScreen({
  mode,
  scenario,
  assessment,
  paymentShown,
  onPay,
  onDontPay,
  onVerifyFirst,
  onContinue,
  explanationText = '',
  onExplanationChange,
  onEndSession,
}: ScenarioScreenProps) {
  const isQrShield = mode === 'qrshield';

  return (
    <section className="screen scenario-screen mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="scenario-meta mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className={`mode-label inline-flex min-h-8 items-center rounded-full px-3 text-xs font-semibold ${isQrShield ? 'mode-qrshield bg-teal-50 text-teal-800' : 'mode-baseline bg-slate-100 text-slate-700'}`}>
          {isQrShield ? 'QRShield mode' : 'Baseline mode'}
        </span>
        <span className="scenario-context text-xs font-medium capitalize text-slate-500">{scenario.context.replace('_', ' ')}</span>
      </div>
      <header className="scenario-heading mb-6">
        <p className="eyebrow text-xs font-semibold uppercase tracking-[0.12em] text-teal-700">{scenario.id}</p>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-slate-950">{scenario.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{scenario.description}</p>
      </header>

      {isQrShield
        ? <PaymentCard payload={scenario.payload} />
        : (
          <section className="baseline-view rounded-xl border border-slate-200 bg-slate-50 p-4" aria-label="Baseline view">
            <h2 className="font-heading text-base font-semibold text-slate-900">Baseline view</h2>
            <PaymentCard payload={scenario.payload} />
          </section>
        )}

      {isQrShield && assessment && <VerdictPanel assessment={assessment} />}

      {isQrShield && (
        <label className="field-label explanation-label grid gap-2 text-sm font-medium text-slate-800" htmlFor="warning-explanation">
          Explain the warning in your own words
          <Textarea
            id="warning-explanation"
            className="explanation-input min-h-24 border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-teal-600 focus-visible:ring-teal-600/20"
            rows={3}
            placeholder="Write what you would check before deciding"
            value={explanationText}
            onChange={event => onExplanationChange?.(event.target.value)}
          />
        </label>
      )}

      {paymentShown ? (
        <div className="simulation-confirmation mt-5 grid gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center" role="status">
          <p className="font-semibold text-emerald-800">Simulation: no payment made</p>
          <GradientButton className="w-full" type="button" onClick={onContinue}>
            Continue
          </GradientButton>
        </div>
      ) : (
        <div className="decision-actions mt-5 grid gap-2 sm:grid-cols-3" aria-label="Choose what you would do">
          <Button className="min-h-11 border border-rose-300 bg-rose-600 text-white hover:bg-rose-700" variant="destructive" type="button" onClick={onPay}>Pay</Button>
          <Button className="min-h-11 border-slate-300 bg-white text-slate-700 hover:bg-slate-50" variant="outline" type="button" onClick={onDontPay}>
            Don&apos;t pay
          </Button>
          <Button className="min-h-11 border-slate-300 bg-white text-slate-700 hover:bg-slate-50" variant="outline" type="button" onClick={onVerifyFirst}>
            Verify first
          </Button>
        </div>
      )}
      {onEndSession && !paymentShown && (
        <Button className="end-session-button mt-3 text-teal-700 underline underline-offset-4 hover:bg-teal-50" variant="ghost" type="button" onClick={onEndSession}>
          End session early
        </Button>
      )}
    </section>
  );
}
