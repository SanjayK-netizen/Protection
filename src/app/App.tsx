import { useState, useSyncExternalStore } from 'react';
import { AppNavigation } from '../components/AppNavigation';
import { useHistoryRecords } from '../study/history';
import { getHashSnapshot, getServerHashSnapshot, parseHash, subscribeToHash } from './routing';
import { RouteContent } from './RouteContent';

export default function App() {
  const [sessionActive, setSessionActive] = useState(false);
  const hash = useSyncExternalStore(subscribeToHash, getHashSnapshot, getServerHashSnapshot);
  const route = parseHash(hash);
  const visibleRoute = sessionActive ? { page: 'research-session' as const } : route;
  const history = useHistoryRecords();

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <AppNavigation route={route} />
      <main className="min-h-[65vh]" id="main-content">
        <RouteContent
          route={visibleRoute}
          history={history}
          onSessionActiveChange={setSessionActive}
        />
      </main>
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-6 text-sm leading-relaxed text-slate-600 sm:px-8">
          Research prototype. Nothing leaves your device. Not a guarantee of safety.
        </div>
      </footer>
    </div>
  );
}
