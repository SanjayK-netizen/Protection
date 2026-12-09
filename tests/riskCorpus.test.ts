import { describe, expect, it } from 'vitest';
import { AMOUNT_THRESHOLD_MAP } from '../src/engine/config';
import type { UserContext } from '../src/engine/types';
import { NO_RISK_VERDICT_LABEL, evaluateRisk } from '../src/engine/riskRules';
import { ENGINE_OPTIONS, SCENARIOS } from '../src/engine/scenarios';
import { parseUpiPayload } from '../src/engine/upiParser';

type CorpusLabel = 'legitimate' | 'suspicious';

interface CorpusCase {
  id: string;
  label: CorpusLabel;
  context: UserContext;
  rawPayload: string;
}

const contexts: UserContext[] = [
  'student',
  'employee',
  'shop_customer',
  'merchant',
  'general',
];

const corpus: CorpusCase[] = [
  ...SCENARIOS
    .filter(scenario => !scenario.knownLimitation)
    .map((scenario): CorpusCase => ({
      id: scenario.id,
      label: scenario.groundTruth === 'safe' ? 'legitimate' : 'suspicious',
      context: scenario.context,
      rawPayload: scenario.rawPayload,
    })),
  {
    id: 'legitimate-static-merchant-qr',
    label: 'legitimate' as const,
    context: 'general',
    rawPayload: 'upi://pay?pa=local.bakery@testbank&pn=Local%20Bakery&cu=INR&tn=Pastries',
  },
  {
    id: 'legitimate-cashback-in-payee-name',
    label: 'legitimate' as const,
    context: 'shop_customer',
    rawPayload: 'upi://pay?pa=cashback.market@testbank&pn=Cashback%20Market&am=250&cu=INR&tn=Groceries',
  },
  {
    id: 'suspicious-unknown-handle',
    label: 'suspicious' as const,
    context: 'general',
    rawPayload: 'upi://pay?pa=merchant@unknownbank&pn=Merchant&am=100&cu=INR',
  },
  {
    id: 'suspicious-malformed-address',
    label: 'suspicious' as const,
    context: 'general',
    rawPayload: 'upi://pay?pa=merchant&pn=Merchant&am=100&cu=INR',
  },
  {
    id: 'suspicious-shortened-embedded-url',
    label: 'suspicious' as const,
    context: 'general',
    rawPayload: 'upi://pay?pa=merchant@testbank&pn=Merchant&am=100&cu=INR&url=https%3A%2F%2Fbit.ly%2Fpayment',
  },
  {
    id: 'suspicious-duplicate-payee-address',
    label: 'suspicious' as const,
    context: 'general',
    rawPayload: 'upi://pay?pa=merchant@testbank&pa=attacker@testbank&pn=Merchant&am=100&cu=INR',
  },
];

const edgeCases = [
  {
    id: 'copied-original-qr-known-limitation',
    rawPayload: 'upi://pay?pa=grocery@testbank&pn=Grocery%20Store&am=450&cu=INR&tn=Provisions',
    expectedVerdict: NO_RISK_VERDICT_LABEL,
  },
  {
    id: 'routine-invoice-due-now-language',
    rawPayload: 'upi://pay?pa=merchant@testbank&pn=Merchant&am=100&cu=INR&tn=Water%20bill%20due%20now',
    expectedVerdict: 'Check first',
  },
  {
    id: 'optional-amount-omitted',
    rawPayload: 'upi://pay?pa=merchant@testbank&pn=Merchant&cu=INR',
    expectedVerdict: NO_RISK_VERDICT_LABEL,
  },
] as const;

function assess(rawPayload: string, context: UserContext) {
  return evaluateRisk(parseUpiPayload(rawPayload), ENGINE_OPTIONS, context);
}

describe('Labeled QR payload regression corpus', () => {
  it('measures false alarms and missed indicators on controlled synthetic examples', () => {
    const results = corpus.map(testCase => ({
      ...testCase,
      assessment: assess(testCase.rawPayload, testCase.context),
    }));
    const legitimate = results.filter(result => result.label === 'legitimate');
    const suspicious = results.filter(result => result.label === 'suspicious');
    const falseAlarms = legitimate.filter(
      result => result.assessment.verdict !== NO_RISK_VERDICT_LABEL
    );
    const missedIndicators = suspicious.filter(
      result => result.assessment.verdict === NO_RISK_VERDICT_LABEL
    );
    const falseAlarmRatePercent = Number(
      ((falseAlarms.length / legitimate.length) * 100).toFixed(1)
    );
    const missedIndicatorRatePercent = Number(
      ((missedIndicators.length / suspicious.length) * 100).toFixed(1)
    );

    expect({
      legitimateCases: legitimate.length,
      suspiciousCases: suspicious.length,
      falseAlarmCount: falseAlarms.length,
      falseAlarmRatePercent,
      falseAlarmIds: falseAlarms.map(result => result.id),
      missedIndicatorCount: missedIndicators.length,
      missedIndicatorRatePercent,
      missedIndicatorIds: missedIndicators.map(result => result.id),
    }).toEqual({
      legitimateCases: 7,
      suspiciousCases: 8,
      falseAlarmCount: 1,
      falseAlarmRatePercent: 14.3,
      falseAlarmIds: ['SCEN-09'],
      missedIndicatorCount: 0,
      missedIndicatorRatePercent: 0,
      missedIndicatorIds: [],
    });
  });

  it('keeps known edge cases visible outside aggregate accuracy counts', () => {
    for (const testCase of edgeCases) {
      const assessment = assess(testCase.rawPayload, 'general');
      expect(assessment.verdict, testCase.id).toBe(testCase.expectedVerdict);
    }
  });

  it('reports the current threshold boundary for every user context', () => {
    for (const context of contexts) {
      const threshold = AMOUNT_THRESHOLD_MAP[context];
      const atThreshold = assess(
        `upi://pay?pa=merchant@testbank&pn=Merchant&am=${threshold.toFixed(2)}&cu=INR`,
        context
      );
      const aboveThreshold = assess(
        `upi://pay?pa=merchant@testbank&pn=Merchant&am=${(threshold + 0.01).toFixed(2)}&cu=INR`,
        context
      );

      expect(atThreshold.verdict, `${context} at threshold`).toBe(NO_RISK_VERDICT_LABEL);
      expect(aboveThreshold.verdict, `${context} above threshold`).toBe('Check first');
    }
  });
});
