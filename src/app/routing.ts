export type AppRoute =
  | { page: 'home' }
  | { page: 'check'; scenarioId?: string }
  | { page: 'how-it-works' }
  | { page: 'about' }
  | { page: 'research-dashboard' }
  | { page: 'research-inspect'; scenarioId?: string }
  | { page: 'research-compare'; scenarioId?: string }
  | { page: 'research-session' }
  | { page: 'research-history' };

type ResearchPage = Extract<AppRoute, { page: `research-${string}` }>['page'];

const RESEARCH_PAGES: Record<string, ResearchPage> = {
  dashboard: 'research-dashboard',
  inspect: 'research-inspect',
  compare: 'research-compare',
  session: 'research-session',
  history: 'research-history',
};

export function parseHash(hash: string): AppRoute {
  const normalized = hash.startsWith('#') ? hash.slice(1) : hash;
  const [path = '/', query = ''] = normalized.split('?');
  const segments = path.split('/').filter(Boolean);

  if (segments.length === 0) return { page: 'home' };

  const page = segments[0];
  if (page === 'check') {
    return {
      page: 'check',
      scenarioId: new URLSearchParams(query).get('scenario') ?? undefined,
    };
  }
  if (page === 'how-it-works') return { page: 'how-it-works' };
  if (page === 'about') return { page: 'about' };

  const researchPage = page === 'research'
    ? RESEARCH_PAGES[segments[1] ?? '']
    : RESEARCH_PAGES[page];
  if (!researchPage) return { page: 'home' };

  if (researchPage === 'research-inspect' || researchPage === 'research-compare') {
    return {
      page: researchPage,
      scenarioId: new URLSearchParams(query).get('scenario') ?? undefined,
    };
  }
  return { page: researchPage };
}

export function formatHash(route: AppRoute): string {
  if (route.page === 'check') {
    return route.scenarioId
      ? `#/check?scenario=${encodeURIComponent(route.scenarioId)}`
      : '#/check';
  }
  if (route.page === 'research-inspect' || route.page === 'research-compare') {
    const page = route.page.replace('research-', '');
    return route.scenarioId
      ? `#/research/${page}?scenario=${encodeURIComponent(route.scenarioId)}`
      : `#/research/${page}`;
  }
  if (route.page.startsWith('research-')) {
    return `#/research/${route.page.replace('research-', '')}`;
  }
  return route.page === 'home' ? '#/' : `#/${route.page}`;
}

export function getHashSnapshot(): string {
  return typeof window === 'undefined' ? '#/' : window.location.hash || '#/';
}

export const getServerHashSnapshot = (): string => '#/';

export function subscribeToHash(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}
