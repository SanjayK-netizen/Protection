import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AppNavigation } from '../src/components/AppNavigation';
import { CompareScreen } from '../src/screens/compare/CompareScreen';
import { DashboardScreen } from '../src/screens/dashboard/DashboardScreen';
import { HistoryScreen } from '../src/screens/history/HistoryScreen';
import { InspectScreen } from '../src/screens/inspect/InspectScreen';
import { TestSessionScreen } from '../src/screens/session/TestSessionScreen';
import { VerdictPanel } from '../src/components/VerdictPanel';
import { TrustedQrRegistryPanel } from '../src/components/TrustedQrRegistryPanel';
import { evaluateRisk } from '../src/engine/riskRules';
import { parseUpiPayload } from '../src/engine/upiParser';

describe('QRShield screens', () => {
  it('renders the active app screens', () => {
    const elements = [
      createElement(AppNavigation, { route: { page: 'home' } }),
      createElement(DashboardScreen, { history: [] }),
      createElement(InspectScreen),
      createElement(CompareScreen),
      createElement(TestSessionScreen),
      createElement(HistoryScreen),
    ];
    for (const element of elements) {
      expect(() => renderToStaticMarkup(element)).not.toThrow();
    }
  });

  it('exposes only the public navigation pages', () => {
    const nav = renderToStaticMarkup(createElement(AppNavigation, { route: { page: 'home' } }));
    expect(nav).toContain('Home');
    expect(nav).toContain('Check a QR');
    expect(nav).toContain('How it works');
    expect(nav).toContain('About');
    expect(nav).not.toContain('Compare modes');
    expect(nav).not.toContain('Test session');
    expect(nav).not.toContain('History');
  });

  it('labels clean results as unverified and explains the authenticity limit', () => {
    const assessment = evaluateRisk(
      parseUpiPayload('upi://pay?pa=merchant@oksbi&pn=Merchant&am=50'),
      {},
      'general'
    );
    const markup = renderToStaticMarkup(createElement(VerdictPanel, { assessment }));

    expect(markup).toContain('No risk indicators found (this does not mean it is safe)');
    expect(markup).not.toContain('SAFE');
    expect(markup).toContain(
      'Before paying, confirm the recipient and amount independently through a trusted channel.'
    );
    expect(markup).toContain('cannot tell whether a QR code is genuine');
  });

  it('renders a separate local registered-QR comparison panel', () => {
    const markup = renderToStaticMarkup(createElement(TrustedQrRegistryPanel, {
      rawPayload: 'upi://pay?pa=shop@okaxis&pn=Campus%20Shop&am=50',
    }));

    expect(markup).toContain('Registered reference comparison');
    expect(markup).toContain('Local reference demo');
    expect(markup).toContain('Loading local references');
  });
});
