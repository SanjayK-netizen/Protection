import type { AppRoute } from '../app/routing';
import { formatHash } from '../app/routing';

interface AppNavigationProps {
  route: AppRoute;
}

const items = [
  { page: 'home', label: 'Home' },
  { page: 'check', label: 'Check a QR' },
  { page: 'how-it-works', label: 'How it works' },
  { page: 'about', label: 'About' },
] as const;

export function AppNavigation({ route }: AppNavigationProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8" aria-label="Main navigation">
        <a
          href="#/"
          className="inline-flex min-h-11 items-center gap-3 rounded-lg text-slate-950 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
          aria-label="QRShield home"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-teal-700 text-lg font-bold text-white" aria-hidden="true">Q</span>
          <span className="text-lg font-semibold tracking-tight">QRShield</span>
        </a>
        <div className="flex w-full items-center gap-1 overflow-x-auto sm:w-auto sm:gap-2">
          {items.map(item => {
            const active = route.page === item.page
              || (item.page === 'check' && route.page === 'research-inspect');
            const href = formatHash({ page: item.page });
            return (
              <a
                key={item.page}
                href={href}
                className={`inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${
                  active
                    ? 'bg-teal-50 text-teal-900'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
