import { NO_RISK_VERDICT_LABEL } from '../engine/riskRules';
import type { Verdict } from '../engine/types';

interface VerdictBadgeProps {
  verdict: Verdict;
}

export function verdictLabel(verdict: Verdict): string {
  if (verdict === NO_RISK_VERDICT_LABEL) return NO_RISK_VERDICT_LABEL;
  if (verdict === 'Check first') return 'VERIFY FIRST';
  return 'SUSPICIOUS';
}

export function VerdictBadge({ verdict }: VerdictBadgeProps) {
  const icon = verdict === NO_RISK_VERDICT_LABEL ? '✓' : verdict === 'Check first' ? '!' : '×';
  const tone = verdict === NO_RISK_VERDICT_LABEL ? 'safe' : verdict === 'Check first' ? 'check-first' : 'risky';
  return (
    <span className={`verdict-badge ${tone}`} aria-label={verdictLabel(verdict)}>
      <span className="verdict-icon" aria-hidden="true">{icon}</span>
      <span>{verdictLabel(verdict)}</span>
    </span>
  );
}
