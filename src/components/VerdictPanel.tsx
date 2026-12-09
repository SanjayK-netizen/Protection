import { NO_RISK_VERDICT_LABEL } from '../engine/riskRules';
import type { RiskAssessment } from '../engine/types';
import { VerdictBadge } from './VerdictBadge';
import { ShieldCheck } from 'lucide-react';

interface VerdictPanelProps {
  assessment: RiskAssessment;
}

export function VerdictPanel({ assessment }: VerdictPanelProps) {
  const panelTone = assessment.verdict === NO_RISK_VERDICT_LABEL
    ? 'border-emerald-200 bg-emerald-50/70'
    : assessment.verdict === 'Check first'
      ? 'border-amber-200 bg-amber-50/70'
      : 'border-rose-200 bg-rose-50/70';

  return (
    <section
      className={`verdict-panel my-4 rounded-2xl border p-4 shadow-sm sm:p-5 ${panelTone}`}
      aria-labelledby="verdict-heading"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="verdict-heading" className="font-heading text-base font-semibold text-slate-950">
          QRShield check
        </h2>
        <VerdictBadge verdict={assessment.verdict} />
      </div>
      <div className="verdict-reasons mt-5 border-t border-slate-200/80 pt-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-800">What we found</h3>
        {assessment.triggeredRules.length > 0 ? (
          <ul className="space-y-2 pl-5 text-sm leading-relaxed text-slate-700 marker:text-slate-400">
            {assessment.triggeredRules.map((rule, index) => (
              <li key={`${rule.code}-${index}`}>{rule.reason}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm leading-relaxed text-slate-700">No warning indicators were found in this check.</p>
        )}
      </div>
      <p className="recommended-check mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-white/80 p-3 text-sm leading-relaxed text-slate-800">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
        <span><strong className="font-semibold text-slate-950">Recommended check:</strong> {assessment.recommendedCheck}</span>
      </p>
      <p className="muted-copy mt-3 text-xs leading-relaxed text-slate-600">
        This result is a risk-pattern check only. It cannot confirm that a QR code is original or prove that it is fake.
      </p>
    </section>
  );
}
