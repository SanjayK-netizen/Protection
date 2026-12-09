import type { AppRoute } from '../app/routing';
import { formatHash } from '../app/routing';
import { GitCompareArrows, History, Info, LayoutDashboard, Play, ScanLine } from 'lucide-react';
import { domAnimation, LazyMotion, MotionConfig, m } from 'motion/react';

interface AppNavigationProps {
  route: AppRoute;
}

const items = [
  { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { page: 'inspect', label: 'Inspect a QR', icon: ScanLine },
  { page: 'compare', label: 'Compare modes', icon: GitCompareArrows },
  { page: 'session', label: 'Test session', icon: Play },
  { page: 'history', label: 'History & export', icon: History },
  { page: 'limitations', label: 'Limitations', icon: Info },
];

export function AppNavigation({ route }: AppNavigationProps) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <nav
          className="app-navigation sticky top-11 z-20 flex h-[calc(100vh-2.75rem)] min-h-[32.5rem] flex-col border-r border-slate-200 bg-white/95 p-5 shadow-sm backdrop-blur md:p-4 max-[900px]:h-auto max-[900px]:min-h-0 max-[900px]:border-r-0 max-[900px]:border-b max-[900px]:px-3 max-[900px]:py-2"
          aria-label="Main navigation"
        >
          <a
            className="brand-link mb-8 ml-1 flex items-center gap-3 text-slate-950 no-underline max-[900px]:hidden"
            href="#/dashboard"
            aria-label="QRShield dashboard"
          >
            <span className="brand-mark grid size-10 place-items-center rounded-xl bg-slate-950 text-lg font-bold text-white" aria-hidden="true">Q</span>
            <span className="font-semibold tracking-tight">
              QRShield
              <small className="mt-0.5 block text-xs font-normal text-slate-500">Research prototype</small>
            </span>
          </a>
          <div className="navigation-items flex flex-col gap-1.5 max-[900px]:flex-row max-[900px]:overflow-x-auto">
            {items.map(item => {
              const active = route.page === item.page;
              const href = formatHash({ page: item.page } as AppRoute);
              const Icon = item.icon;
              return (
                <m.a
                  key={item.page}
                  href={href}
                  className={`navigation-link flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white max-[900px]:min-h-10 max-[900px]:shrink-0 max-[900px]:px-3 max-[900px]:text-xs ${
                    active
                      ? 'active bg-slate-950 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                  aria-current={active ? 'page' : undefined}
                  whileHover={{ x: active ? 0 : 2 }}
                  transition={{ duration: 0.16 }}
                >
                  <Icon className={`navigation-icon size-[1.1rem] shrink-0 ${active ? 'text-cyan-200' : 'text-slate-400'}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </m.a>
              );
            })}
          </div>
          <p className="navigation-footnote mt-auto px-1 pb-1 pt-6 text-xs leading-relaxed text-slate-500 max-[900px]:hidden">
            Offline checks · No QR authenticity verification
          </p>
        </nav>
      </LazyMotion>
    </MotionConfig>
  );
}
