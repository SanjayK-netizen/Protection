# Architecture

## Repository tree

```text
src/
├── app/ (App.tsx, main.tsx, routing.ts)
├── components/ (.gitkeep, AppNavigation.tsx, CameraScanner.tsx, PaymentCard.tsx,
│               TrustedQrRegistryPanel.tsx,
│               SimulationBanner.tsx, VerdictBadge.tsx, VerdictPanel.tsx)
├── data/ (.gitkeep, knownHandles.json, scenarios.json)
├── engine/ (.gitkeep, config.ts, riskRules.ts, scenarios.ts, trustedQrRegistry.ts,
│            types.ts, upiParser.ts)
├── screens/
│   ├── .gitkeep
│   ├── compare/ (CompareScreen.tsx)
│   ├── dashboard/ (DashboardScreen.tsx)
│   ├── history/ (HistoryScreen.tsx)
│   ├── inspect/ (InspectScreen.tsx)
│   ├── limitations/ (LimitationsScreen.tsx)
│   └── session/ (ScenarioScreen.tsx, StartScreen.tsx, SummaryScreen.tsx,
│                 TestSessionScreen.tsx)
├── study/ (assessment.ts, csv.ts, history.ts, session.ts)
├── styles/ (index.css)
└── vite-env.d.ts

tests/ (phase3-baseline-boundary, phase3-csv, phase3-history, phase3-scenarios,
       phase3-screens, phase3-session-routing, riskCorpus, riskRules, routing,
       scaffold, screens, upiParser) — all `.test.ts`
docs/ (.gitkeep, ARCHITECTURE.md, LIMITATIONS.md)
```

## Folder responsibilities

- `src/engine/`: parser, risk rules, configuration, scenarios, and shared types.
- `src/engine/trustedQrRegistry.ts`: exact decoded-payload comparison and browser-storage helpers for the local registry demo.
- `src/study/`: assessment, session, local-history, and CSV tools.
- `src/app/`: application shell, hash routing, and React entry point.
- `src/components/`: reusable UI components.
- `src/screens/`: feature-grouped UI pages.
- `src/data/`: synthetic scenarios and convenience UPI handles.
- `src/styles/`: global stylesheet.

## Dependency rules

- Screens may use components, app routing, study tools, and engine APIs. Engine scenario loading owns imports from `data/`.
- There is no `lib/` directory in this layout; its former logic is separated into `engine/` and `study/`. Neither imports screens.
- `assessmentForMode` in `src/study/assessment.ts` returns before invoking `evaluateRisk` for baseline mode.

## Risk rules and verdict

- Rule 1 checks payee-name and UPI-ID mismatch; Rule 2 checks unrecognized UPI handles.
- Rule 3 checks look-alikes of configured trusted payees; Rule 4 flags receive/refund/cashback wording in the payment note.
- Rule 5 flags amounts above the configured context threshold; invalid amounts are high severity.
- Rule 6 flags non-UPI, unsupported, web-link, shortened-link, and embedded-URL payloads; Rule 7 flags urgency wording.
- Verdict: no findings gives “No indicators detected”; any high-severity finding or 2+ findings gives “Risky”; otherwise one finding gives “Check first”.

See [Known limitations](./LIMITATIONS.md) before relying on any result. The `p3-poc` tag points to commit `4538f7c`, the Phase 3 snapshot.

## Deployment

This is a static Vite app. For Vercel, use framework **Vite**, build command `npm run build`, and output directory `dist`. Routing uses URL hashes, so no rewrites are needed. Camera access requires HTTPS.
