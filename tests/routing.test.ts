import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RouteContent } from '../src/app/RouteContent';
import { formatHash, parseHash } from '../src/app/routing';

function renderRoute(hash: string): string {
  return renderToStaticMarkup(createElement(RouteContent, {
    route: parseHash(hash),
    history: [],
    onSessionActiveChange: () => undefined,
  }));
}

describe('App routing', () => {
  it('round-trips the public pages', () => {
    for (const page of ['home', 'check', 'how-it-works', 'about'] as const) {
      expect(parseHash(formatHash({ page }))).toEqual({ page });
    }
    expect(parseHash('#/')).toEqual({ page: 'home' });
    expect(parseHash('#/unknown')).toEqual({ page: 'home' });
  });

  it('round-trips hidden research routes and scenario links', () => {
    for (const page of [
      'research-dashboard',
      'research-inspect',
      'research-compare',
      'research-session',
      'research-history',
    ] as const) {
      expect(parseHash(formatHash({ page }))).toEqual({ page });
    }
    const route = { page: 'research-compare', scenarioId: 'SCEN-10' } as const;
    expect(parseHash(formatHash(route))).toEqual(route);
    expect(parseHash('#/research/inspect?scenario=SCEN-05')).toEqual({
      page: 'research-inspect',
      scenarioId: 'SCEN-05',
    });
  });

  it('keeps old research hashes working as aliases', () => {
    expect(parseHash('#/compare')).toEqual({ page: 'research-compare', scenarioId: undefined });
    expect(parseHash('#/session')).toEqual({ page: 'research-session' });
    expect(parseHash('#/inspect?scenario=SCEN-05')).toEqual({
      page: 'research-inspect',
      scenarioId: 'SCEN-05',
    });
  });

  it('renders all public routes', () => {
    expect(renderRoute('#/')).toContain('Check a payment QR before you pay');
    expect(renderRoute('#/check')).toContain('Scan, paste, or type the contents of a QR code');
    expect(renderRoute('#/how-it-works')).toContain('How the result is chosen');
    expect(renderRoute('#/about')).toContain('A student innovation research prototype');
  });

  it('renders research routes with a research-mode note', () => {
    const researchRoutes = [
      ['#/research/dashboard', 'Check a payment QR'],
      ['#/research/inspect', 'Inspect a QR payload'],
      ['#/research/compare', 'Baseline vs QRShield'],
      ['#/research/session', 'Pre-payment safety simulation'],
      ['#/research/history', 'Review, export, or delete your records'],
    ];
    for (const [hash, content] of researchRoutes) {
      const markup = renderRoute(hash);
      expect(markup).toContain('Research mode');
      expect(markup).toContain(content);
    }
  });
});
