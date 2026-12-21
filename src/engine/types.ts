export type UserContext = 'student' | 'employee' | 'shop_customer' | 'merchant' | 'general';

export interface ParsedUpiPayload {
  raw: string;
  isUpi: boolean;
  isUrl: boolean;
  isShortenedUrl: boolean;
  pa?: string;
  pn?: string;
  am?: number;
  cu?: string;
  tn?: string;
  mc?: string;
  tr?: string;
  tid?: string;
  url?: string;
  embeddedUrlField?: string;
  username?: string;
  handle?: string;
  error?: string;
  validationErrors?: string[];
}

export type Verdict = 'No indicators detected' | 'Check first' | 'Risky';

export interface TriggeredRule {
  id: number;
  code: string;
  title: string;
  reason: string;
  severity: 'low' | 'medium' | 'high';
}

export interface RiskAssessment {
  verdict: Verdict;
  triggeredRules: TriggeredRule[];
  reasons: string[];
  recommendedCheck: string;
  riskScore: number;
  userContext: UserContext;
}

export interface TrustedPayee {
  name: string;
  vpa: string;
  category?: string;
}

export interface RuleEvaluatorOptions {
  knownHandles?: string[];
  trustedPayees?: TrustedPayee[];
  amountThreshold?: number;
  lookalikeMaxDistance?: number;
  context?: UserContext;
}

export interface Scenario {
  id: string;
  context: UserContext;
  setting: string;
  title: string;
  description: string;
  rawPayload: string;
  payeeName: string;
  payeeVpa: string;
  amount: number;
  note: string;
  groundTruth: 'safe' | 'risky';
  knownLimitation?: boolean;
}

export type ScenarioExpectedVerdict = Verdict;

export interface ScenarioResult {
  scenario: Scenario;
  payload: ParsedUpiPayload;
  assessment: RiskAssessment;
  expectedVerdict: ScenarioExpectedVerdict;
  outcome: 'Match' | 'Known limitation' | 'Mismatch';
}

export interface EngineSummary {
  scenarioCount: number;
  safeGroundTruthCount: number;
  riskyGroundTruthCount: number;
  riskyFlagged: number;
  inScopeRiskyCount: number;
  inScopeRiskyFlagged: number;
  safeRiskyCount: number;
  safeCheckFirstCount: number;
  ruleCoverage: { ruleId: number; count: number }[];
  results: ScenarioResult[];
}
