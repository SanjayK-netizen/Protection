import GradientButton from '../../components/kokonutui/gradient-button';

interface SummaryScreenProps {
  completed: number;
  onNewSession?: () => void;
}

export function SummaryScreen({ completed, onNewSession }: SummaryScreenProps) {
  return (
    <section className="screen summary-screen mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10" aria-labelledby="summary-heading">
      <p className="eyebrow text-xs font-semibold uppercase tracking-[0.12em] text-teal-700">Simulation complete</p>
      <h1 id="summary-heading" className="font-heading text-3xl font-semibold tracking-tight text-slate-950">Thank you</h1>
      <p className="mt-2 text-sm text-slate-600">You completed {completed} trial{completed === 1 ? '' : 's'}.</p>
      {onNewSession && <GradientButton className="mt-5 w-full sm:max-w-xs" type="button" onClick={onNewSession}>Start a new session</GradientButton>}
    </section>
  );
}
