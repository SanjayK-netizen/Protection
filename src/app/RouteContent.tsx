import type { ReactNode } from 'react';
import type { AppRoute } from './routing';
import type { HistoryRecord } from '../study/history';
import { CompareScreen } from '../screens/compare/CompareScreen';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { HistoryScreen } from '../screens/history/HistoryScreen';
import { InspectScreen } from '../screens/inspect/InspectScreen';
import { AboutScreen, HomeScreen, HowItWorksScreen } from '../screens/public/PublicScreens';
import { TestSessionScreen } from '../screens/session/TestSessionScreen';

interface RouteContentProps {
  route: AppRoute;
  history: HistoryRecord[];
  onSessionActiveChange: (active: boolean) => void;
}

function ResearchPage({ children }: { children: ReactNode }) {
  return (
    <div>
      <p className="mx-auto mt-6 w-full max-w-6xl px-5 text-sm font-medium text-slate-600 sm:px-8" role="note">
        Research mode · Synthetic study and local reference features.
      </p>
      {children}
    </div>
  );
}

export function RouteContent({ route, history, onSessionActiveChange }: RouteContentProps) {
  switch (route.page) {
    case 'home':
      return <HomeScreen />;
    case 'check':
      return <InspectScreen />;
    case 'how-it-works':
      return <HowItWorksScreen />;
    case 'about':
      return <AboutScreen />;
    case 'research-dashboard':
      return <ResearchPage><DashboardScreen history={history} /></ResearchPage>;
    case 'research-inspect':
      return <ResearchPage><InspectScreen researchMode /></ResearchPage>;
    case 'research-compare':
      return <ResearchPage><CompareScreen initialScenarioId={route.scenarioId} /></ResearchPage>;
    case 'research-session':
      return <ResearchPage><TestSessionScreen onSessionActiveChange={onSessionActiveChange} /></ResearchPage>;
    case 'research-history':
      return <ResearchPage><HistoryScreen /></ResearchPage>;
  }
}
