import { Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from '@/state/store';
import { Onboarding } from '@/features/onboarding/Onboarding';
import { AppShell } from '@/components/AppShell';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { Trades } from '@/features/dashboard/Trades';
import { PositionDetail } from '@/features/dashboard/PositionDetail';
import { Methodology } from '@/features/dashboard/Methodology';
import { Account } from '@/features/dashboard/Account';
import { Import } from '@/features/dashboard/Import';
import { Coach } from '@/features/coach/Coach';
import { Upgrade } from '@/features/billing/Upgrade';
import { JournalGate } from '@/features/journal/JournalGate';
import { ConnectBroker } from '@/features/trades/ConnectBroker';

/** A standalone (no bottom-nav) screen wrapped in the phone frame. */
function Standalone({ children }: { children: React.ReactNode }) {
  return <div className="app-frame px-4 pb-12">{children}</div>;
}

function RequireOnboarding({ children }: { children: React.ReactNode }) {
  const { onboardingComplete } = useStore();
  if (!onboardingComplete) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  const { onboardingComplete } = useStore();

  return (
    <Routes>
      <Route path="/" element={onboardingComplete ? <Navigate to="/app" replace /> : <Onboarding />} />

      {/* full-screen blocking gate */}
      <Route
        path="/journal"
        element={
          <RequireOnboarding>
            <JournalGate />
          </RequireOnboarding>
        }
      />

      {/* main app shell */}
      <Route
        path="/app"
        element={
          <RequireOnboarding>
            <AppShell />
          </RequireOnboarding>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="trades" element={<Trades />} />
        <Route path="coach" element={<Coach />} />
        <Route path="account" element={<Account />} />
        <Route path="position/:id" element={<PositionDetail />} />
      </Route>

      {/* standalone screens */}
      <Route path="/upgrade" element={<Standalone><Upgrade /></Standalone>} />
      <Route path="/methodology" element={<Standalone><Methodology /></Standalone>} />
      <Route path="/import" element={<Standalone><Import /></Standalone>} />
      <Route
        path="/connect"
        element={
          <RequireOnboarding>
            <Standalone>
              <ConnectBroker />
            </Standalone>
          </RequireOnboarding>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
