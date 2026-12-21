import { describe, expect, it } from 'vitest';
import {
  AMOUNT_THRESHOLD_MAP,
  LOOKALIKE_MAX_DISTANCE,
} from '../src/engine/config';
import { NO_RISK_VERDICT_LABEL } from '../src/engine/riskRules';
import { SCENARIOS, summarizeScenarios } from '../src/engine/scenarios';
import {
  checkTrustedQrPayload,
  createTrustedQrReference,
  loadTrustedQrReferences,
  saveTrustedQrReferences,
} from '../src/engine/trustedQrRegistry';

describe('Phase 3 fixed scenario and engine expectations', () => {
  it('loads the original ten scenarios and returns the specified engine verdicts', () => {
    expect(SCENARIOS).toHaveLength(10);
    const summary = summarizeScenarios();
    expect(summary.results.map(result => result.expectedVerdict)).toEqual([
      NO_RISK_VERDICT_LABEL, NO_RISK_VERDICT_LABEL, NO_RISK_VERDICT_LABEL, NO_RISK_VERDICT_LABEL,
      'Risky', 'Risky', 'Risky', 'Risky', 'Check first', NO_RISK_VERDICT_LABEL,
    ]);
    expect(summary.results.map(result => result.assessment.verdict)).toEqual([
      NO_RISK_VERDICT_LABEL, NO_RISK_VERDICT_LABEL, NO_RISK_VERDICT_LABEL, NO_RISK_VERDICT_LABEL,
      'Risky', 'Risky', 'Risky', 'Risky', 'Check first', NO_RISK_VERDICT_LABEL,
    ]);
  });

  it('preserves the configured thresholds and look-alike distance', () => {
    expect(AMOUNT_THRESHOLD_MAP).toEqual({
      student: 2000,
      employee: 10000,
      shop_customer: 5000,
      merchant: 25000,
      general: 5000,
    });
    expect(LOOKALIKE_MAX_DISTANCE).toBe(2);
  });

  it('reports the live scenario summary without treating the exact-copy limitation as in-scope', () => {
    const summary = summarizeScenarios();
    expect(summary.riskyFlagged).toBe(4);
    expect(summary.riskyGroundTruthCount).toBe(5);
    expect(summary.inScopeRiskyFlagged).toBe(4);
    expect(summary.inScopeRiskyCount).toBe(4);
    expect(summary.safeRiskyCount).toBe(0);
    expect(summary.safeCheckFirstCount).toBe(1);
    expect(summary.ruleCoverage.find(rule => rule.ruleId === 2)?.count).toBe(0);
  });

  it('keeps SCEN-10 risky in ground truth, Safe in the engine, and marked as a known limitation', () => {
    const result = summarizeScenarios().results.find(item => item.scenario.id === 'SCEN-10');
    expect(result?.scenario.groundTruth).toBe('risky');
    expect(result?.scenario.knownLimitation).toBe(true);
    expect(result?.assessment.verdict).toBe(NO_RISK_VERDICT_LABEL);
    expect(result?.expectedVerdict).toBe(NO_RISK_VERDICT_LABEL);
    expect(result?.outcome).toBe('Known limitation');
  });

  it('matches SCEN-10 after its trusted original is saved, despite no engine risk indicators', () => {
    const result = summarizeScenarios().results.find(item => item.scenario.id === 'SCEN-10');
    if (!result) throw new Error('Expected SCEN-10 to be present in the scenario corpus.');
    expect(result.assessment.verdict).toBe(NO_RISK_VERDICT_LABEL);
    expect(result.assessment.triggeredRules).toHaveLength(0);

    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const reference = createTrustedQrReference(
      result.scenario.rawPayload,
      '2026-01-01T00:00:00.000Z',
    );
    if (!reference) throw new Error('Expected the trusted SCEN-10 original to be registrable.');

    expect(checkTrustedQrPayload(result.scenario.rawPayload, [])).toEqual({
      status: 'not-registered',
    });
    saveTrustedQrReferences(storage, [reference]);
    expect(checkTrustedQrPayload(
      result.scenario.rawPayload,
      loadTrustedQrReferences(storage),
    )).toEqual({ status: 'match', reference });
  });
});
