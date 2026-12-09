import type { ParsedUpiPayload, RiskAssessment, UserContext } from '../engine/types';
import { evaluateRisk } from '../engine/riskRules';
import { ENGINE_OPTIONS } from '../engine/scenarios';

export type ParticipantMode = 'baseline' | 'qrshield';

export function assessmentForMode(
  mode: ParticipantMode,
  payload: ParsedUpiPayload,
  context: UserContext,
  assess: typeof evaluateRisk = evaluateRisk
): RiskAssessment | undefined {
  if (mode === 'baseline') return undefined;
  return assess(payload, ENGINE_OPTIONS, context);
}
