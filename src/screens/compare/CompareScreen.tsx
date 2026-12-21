import { useState } from 'react';
import { PaymentCard } from '../../components/PaymentCard';
import { VerdictPanel } from '../../components/VerdictPanel';
import { formatHash } from '../../app/routing';
import { summarizeScenarios } from '../../engine/scenarios';
import { parseUpiPayload } from '../../engine/upiParser';
import { VerdictBadge } from '../../components/VerdictBadge';
import { Button } from '../../components/ui/button';

interface CompareScreenProps {
  initialScenarioId?: string;
}

export function CompareScreen({ initialScenarioId }: CompareScreenProps) {
  const summary = summarizeScenarios();
  const [selectedId, setSelectedId] = useState(
    summary.results.some(result => result.scenario.id === initialScenarioId)
      ? initialScenarioId!
      : summary.results[0].scenario.id
  );
  const selected = summary.results.find(result => result.scenario.id === selectedId) ?? summary.results[0];

  return (
    <section className="workspace-screen">
      <header className="page-header">
        <div><p className="eyebrow">Mode comparison</p><h1>Baseline vs QRShield</h1><p>The same synthetic payload details are shown in both modes; only QRShield adds rule evaluation.</p></div>
      </header>
      <div className="trial-cards mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        <article className="trial-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="text-xs font-medium text-slate-500">T1 · Risky payments flagged</span><strong className="font-heading text-xl font-semibold text-slate-950">{summary.riskyFlagged} of {summary.riskyGroundTruthCount}</strong><small className="text-xs leading-relaxed text-slate-500">In-scope: {summary.inScopeRiskyFlagged} of {summary.inScopeRiskyCount} · Baseline: 0 by design</small></article>
        <article className="trial-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="text-xs font-medium text-slate-500">T2 · Safe payment outcomes</span><strong className="font-heading text-xl font-semibold text-slate-950">{summary.safeRiskyCount} RISKY · {summary.safeCheckFirstCount} CHECK FIRST</strong><small className="text-xs leading-relaxed text-slate-500">At most 1 Check first; measured on current scenarios.</small></article>
        <article className="trial-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="text-xs font-medium text-slate-500">T3 · Human response</span><strong className="font-heading text-xl font-semibold text-slate-950">Not run</strong><small className="text-xs leading-relaxed text-slate-500">No human testing has been conducted.</small></article>
      </div>
      <section className="panel table-panel rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
        <div className="panel-heading"><div><p className="eyebrow">All controlled scenarios</p><h2>What each mode displays</h2></div></div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Scenario</th><th>Baseline shows</th><th>QRShield shows</th><th /></tr></thead>
            <tbody>{summary.results.map(result => (
              <tr key={result.scenario.id} className={result.scenario.id === selectedId ? 'selected-row' : ''}>
                <td><strong>{result.scenario.id}</strong><span className="cell-secondary">{result.scenario.title}</span></td>
                <td>Payee details only; no verdict</td>
                <td><VerdictBadge verdict={result.assessment.verdict} /><span className="cell-secondary">{result.assessment.triggeredRules.length} rule(s)</span></td>
                <td><Button variant="outline" size="sm" className="h-8 border-slate-300 bg-white text-slate-700 hover:bg-slate-50" type="button" onClick={() => {
                  setSelectedId(result.scenario.id);
                  window.location.hash = formatHash({ page: 'research-compare', scenarioId: result.scenario.id });
                }}>Compare</Button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <section className="comparison-panel-grid" aria-label={`Side-by-side comparison for ${selected.scenario.id}`}>
        <article className="panel comparison-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
          <div className="panel-heading"><div><p className="eyebrow">Baseline</p><h2>{selected.scenario.id} · {selected.scenario.title}</h2></div></div>
          <section className="baseline-view rounded-xl border border-slate-200 bg-slate-50 p-4" aria-label="Baseline view">
            <h2 className="mb-3 font-heading text-base font-semibold text-slate-900">Baseline view</h2>
            <PaymentCard payload={parseUpiPayload(selected.scenario.rawPayload)} />
          </section>
          <p className="muted-copy mt-3 text-xs leading-relaxed text-slate-500">Payment details only. No risk verdict or warning is shown.</p>
        </article>
        <article className="panel comparison-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
          <div className="panel-heading"><div><p className="eyebrow">QRShield</p><h2>{selected.scenario.id} · {selected.scenario.title}</h2></div></div>
          <PaymentCard payload={selected.payload} />
          <VerdictPanel assessment={selected.assessment} />
          {selected.scenario.knownLimitation && <div className="limitation-alert"><strong>Known limitation:</strong> Exact trusted-address copies may still show 'No indicators detected'.</div>}
        </article>
      </section>
    </section>
  );
}
