import { FormEvent } from 'react';
import type { ParticipantMode } from '../../study/assessment';
import { isValidParticipantCode } from '../../study/session';
import { Input } from '../../components/ui/input';
import GradientButton from '../../components/kokonutui/gradient-button';
import { Play } from 'lucide-react';

interface StartScreenProps {
  participantCode: string;
  onParticipantCodeChange: (value: string) => void;
  consent: boolean;
  onConsentChange: (value: boolean) => void;
  modeOrder: ParticipantMode[];
  onModeOrderChange: (order: ParticipantMode[]) => void;
  onStart: () => void;
}

export function StartScreen({
  participantCode,
  onParticipantCodeChange,
  consent,
  onConsentChange,
  modeOrder,
  onModeOrderChange,
  onStart,
}: StartScreenProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (consent && isValidParticipantCode(participantCode)) onStart();
  }

  return (
    <section className="screen start-screen mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <header className="screen-heading mb-6">
        <p className="eyebrow text-xs font-semibold uppercase tracking-[0.12em] text-teal-700">QRShield</p>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-slate-950">Pre-payment safety simulation</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">Review each sample payment request. No real payment will be made.</p>
      </header>

      <form className="start-form" onSubmit={submit}>
        <label className="field-label text-sm font-medium text-slate-800" htmlFor="participant-code">
          Anonymous participant code
        </label>
        <Input
          id="participant-code"
          className="h-11 border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-teal-600 focus-visible:ring-teal-600/20"
          type="text"
          autoComplete="off"
          value={participantCode}
          maxLength={12}
          onChange={event => onParticipantCodeChange(event.target.value.trim())}
          placeholder="Enter your assigned code"
        />
        <p className="field-hint -mt-2 text-xs text-slate-500">Use 2–12 letters, numbers, or hyphens. Do not enter a name.</p>
        {participantCode && !isValidParticipantCode(participantCode) && (
          <p className="form-error" role="alert">Use only 2–12 letters, numbers, or hyphens.</p>
        )}

        <fieldset className="mode-order">
          <legend className="mb-1 text-sm font-medium text-slate-800">Mode order</legend>
          <label className="choice-row flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            <input
              type="radio"
              name="mode-order"
              checked={modeOrder[0] === 'baseline'}
              onChange={() => onModeOrderChange(['baseline', 'qrshield'])}
            />
            <span>Baseline first, then QRShield</span>
          </label>
          <label className="choice-row flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            <input
              type="radio"
              name="mode-order"
              checked={modeOrder[0] === 'qrshield'}
              onChange={() => onModeOrderChange(['qrshield', 'baseline'])}
            />
            <span>QRShield first, then Baseline</span>
          </label>
        </fieldset>

        <label className="consent-row flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/60 p-3 text-sm leading-relaxed text-slate-700">
          <input
            type="checkbox"
            checked={consent}
            onChange={event => onConsentChange(event.target.checked)}
          />
          <span>I understand this is a simulation and consent to continue.</span>
        </label>

        <GradientButton
          className="w-full"
          type="submit"
          disabled={!consent || !isValidParticipantCode(participantCode)}
        >
          <Play className="size-4" />
          Start simulation
        </GradientButton>
      </form>
    </section>
  );
}
