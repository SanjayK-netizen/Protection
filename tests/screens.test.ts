import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AppNavigation } from '../src/components/AppNavigation';
import { CompareScreen } from '../src/screens/compare/CompareScreen';
import { DashboardScreen } from '../src/screens/dashboard/DashboardScreen';
import { HistoryScreen } from '../src/screens/history/HistoryScreen';
import { InspectScreen } from '../src/screens/inspect/InspectScreen';
import { LimitationsScreen } from '../src/screens/limitations/LimitationsScreen';
import { TestSessionScreen } from '../src/screens/session/TestSessionScreen';
import { VerdictPanel } from '../src/components/VerdictPanel';
import { TrustedQrRegistryPanel } from '../src/components/TrustedQrRegistryPanel';
import { evaluateRisk } from '../src/engine/riskRules';
import { parseUpiPayload } from '../src/engine/upiParser';

describe('QRShield screens', () => {
  it('renders the active app screens', () => {
    const elements = [
      createElement(AppNavigation, { route: { page: 'dashboard' } }),
      createElement(DashboardScreen, { history: [] }),
      createElement(InspectScreen),
      createElement(CompareScreen),
      createElement(TestSessionScreen),
      createElement(HistoryScreen),
      createElement(LimitationsScreen),
    ];
    for (const element of elements) {
      expect(() => renderToStaticMarkup(element)).not.toThrow();
    }
  });

  it('exposes Compare and Test session navigation', () => {
    const nav = renderToStaticMarkup(createElement(AppNavigation, { route: { page: 'dashboard' } }));
    expect(nav).toContain('Test session');
    expect(nav).toContain('Compare modes');
  });

  it('labels clean results as unverified and explains the authenticity limit', () => {
    const assessment = evaluateRisk(
      parseUpiPayload('upi://pay?pa=merchant@oksbi&pn=Merchant&am=50'),
      {},
      'general'
    );
    const markup = renderToStaticMarkup(createElement(VerdictPanel, { assessment }));

    expect(markup).toContain('No indicators detected');
    expect(markup).not.toContain('SAFE');
    expect(markup).toContain(
      'Before paying, confirm the recipient and amount independently through a trusted channel.'
    );
    expect(markup).toContain('cannot confirm that a QR code is original');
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
