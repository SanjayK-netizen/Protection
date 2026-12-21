# QRShield (Protection)

QRShield is a student innovation research prototype with a simple public product site and an on-device QR content checker. It flags common warning signs but cannot tell whether a code is genuine.

The Check a QR page includes live camera scanning and an image upload fallback; QR decoding runs locally in the browser. The app does not make payments, connect to a bank or merchant, or send QR contents to a server.

## Site routes

- **Home:** `#/`
- **Check a QR:** `#/check`
- **How it works:** `#/how-it-works`
- **About:** `#/about`

Research screens are not linked from the public site. They remain available directly at `#/research/dashboard`, `#/research/inspect`, `#/research/compare`, `#/research/session`, and `#/research/history`.

## Run it

Requires Node.js 18 or newer.

Run commands from the repository root, the folder containing `package.json`. If your terminal is in the parent folder (`D:\QR Sheild`), first enter the project folder:

```powershell
Set-Location .\Protection
```

```bash
npm install
npm run dev
```

## Test and build

```bash
npm test
npm run build
```

The automated suite has 123 tests in 13 files, including a labeled synthetic QR-payload regression corpus and tests for local reference comparison. Corpus metrics are not real-world performance estimates; see [Known limitations](docs/LIMITATIONS.md). The production build runs TypeScript checks and Vite. After building, preview the production output with:

```bash
npm run preview
```

## How it works

1. `src/engine/upiParser.ts` extracts payment details from a `upi://pay` payload and validates the payee address, amount, currency, duplicate critical fields, and embedded URLs; it also identifies unsupported payloads and web links.
2. `src/engine/riskRules.ts` checks for seven risk patterns: name mismatch, unrecognized UPI handle, configured-payee look-alike, deceptive payment wording, unusual amount, non-UPI or web-link payload, and urgency wording.
3. The registered-original demo compares the full decoded UPI payload against references saved in this browser. It reports an exact match or no local match; neither result authenticates a merchant or proves fraud.
4. QRShield shows the payment details, any risk indicators, and a suggested next step.

The handle list in `src/data/knownHandles.json` is only a convenience list and is not an authoritative or current verification source. General inspection has no preconfigured merchant payees; the controlled synthetic scenarios use their own test payees.

## Phase 3 comparison and test session

- **Compare** shows each built-in synthetic scenario in Baseline and QRShield modes. Baseline displays payment details only and does not call the risk engine.
- **Test session** requires an anonymous participant code and explicit consent before starting. It records simulated decisions and consent in this browser's local history; History can export records as CSV.
- The built-in comparison scenarios use synthetic data only. **No human testing has been done.** Test-session UI and automated scenario results are not human-test evidence.
- The session does not make a real payment, and QRShield does not verify a payment or payee with a bank or merchant.

## Important limitations

- **A result is not proof of authenticity.** “No indicators found” means only that these checks did not match; it does not mean the QR code or payee is genuine.
- **A result is not proof of fraud.** “Suspicious” means risk patterns were found; verify the recipient independently.
- **The local reference demo is not an authoritative registry.** Only save a QR after verifying it through an authorized merchant or administrator. A match means the payload equals a saved reference; “not registered” does not mean “fake.” Exact copies still match.
- Amount thresholds are placeholders, not evidence-based recommendations.
- No bank, merchant, or payment network is contacted to validate a transaction.
- Live camera scanning and image upload are implemented, but no human testing has validated them. QR decoding runs locally in the browser; history remains in this browser and may be cleared or unavailable.

See [Known limitations](docs/LIMITATIONS.md) before relying on any result. Do not use this prototype as the sole basis for making a payment.

## Project layout

```text
src/
├── engine/       UPI parser, risk rules, configuration, scenarios, shared types
├── study/        assessment, sessions, local history, CSV export
├── app/          app shell, hash routing, React entry point
├── components/   reusable UI components
├── screens/
│   ├── dashboard/
│   ├── inspect/
│   ├── compare/
│   ├── session/
│   └── history/
├── data/         synthetic scenarios and convenience UPI-handle list
├── styles/       application stylesheet
└── vite-env.d.ts Vite type declarations
tests/            parser, rules, screens, routing, session, history, and export tests
docs/             LIMITATIONS.md
```

Stack: React 18, TypeScript, Vite 6, Vitest 2.
