import { NO_RISK_VERDICT_LABEL } from '../engine/riskRules';
import type { Verdict } from '../engine/types';
import { AlertCircle, CircleCheck, ShieldAlert } from 'lucide-react';

interface VerdictBadgeProps {
  verdict: Verdict;
}

export function verdictLabel(verdict: Verdict): string {
  if (verdict === NO_RISK_VERDICT_LABEL) return 'No risk indicators found (this does not mean it is safe)';
  if (verdict === 'Check first') return 'Check first';
  return 'Risky';
}

export function VerdictBadge({ verdict }: VerdictBadgeProps) {
  const isNoIndicator = verdict === NO_RISK_VERDICT_LABEL;
  const isCheckFirst = verdict === 'Check first';
  const Icon = isNoIndicator ? CircleCheck : isCheckFirst ? AlertCircle : ShieldAlert;
  const tone = isNoIndicator
    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
    : isCheckFirst
      ? 'border-amber-300 bg-amber-50 text-amber-900'
      : 'border-rose-300 bg-rose-50 text-rose-800';

  return (
    <span
      className={`verdict-badge inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-normal ${tone}`}
      aria-label={verdictLabel(verdict)}
    >
      <Icon className="verdict-icon size-4" aria-hidden="true" />
      <span>{verdictLabel(verdict)}</span>
    </span>
  );
}
