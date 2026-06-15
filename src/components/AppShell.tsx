/** App shell: top connection/trial bar, routed content, bottom tab nav. */
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useStore } from '@/state/store';
import { relativeDay } from '@/lib/format';
import { Badge, cx } from './ui';
import { DemoControls } from './DemoControls';
import { AddTradeProvider } from '@/features/trades/AddTradeContext';
import { AddTradeFlow } from '@/features/trades/AddTradeFlow';
import { AddTradeFab } from '@/features/trades/AddTradeFab';
import { BrokerNudge } from '@/features/trades/BrokerNudge';

const TABS = [
  { to: '/app', label: 'Home', icon: '◇', end: true },
  { to: '/app/trades', label: 'Trades', icon: '⇄', end: false },
  { to: '/app/coach', label: 'Coach', icon: '✦', end: false },
  { to: '/app/account', label: 'You', icon: '◉', end: false },
];

export function AppShell() {
  const { brokers, lastSyncedAt, subscription, pendingGateEvents, hasBroker } = useStore();
  const navigate = useNavigate();
  const zerodha = brokers.find((b) => b.broker === 'zerodha');
  const reloginNeeded = zerodha?.connectionHealth === 'relogin_needed';

  return (
    <AddTradeProvider>
    <div className="app-frame pb-24">
      {/* top bar */}
      <header className="sticky top-0 z-30 bg-canvas/85 backdrop-blur border-b border-line px-4 py-3 flex items-center justify-between">
        <button onClick={() => navigate('/app')} className="flex items-center gap-2">
          <span className="text-brand text-lg font-bold">◭</span>
          <span className="font-bold tracking-tight">Prism</span>
        </button>
        <div className="flex items-center gap-2">
          {subscription.tier === 'trial' && (
            <Badge tone="brand">Trial · day {subscription.trialDay}/{subscription.trialLengthDays}</Badge>
          )}
          {subscription.tier === 'free' && <Badge tone="neutral">Free</Badge>}
          {subscription.tier === 'pro' && <Badge tone="pos">Pro</Badge>}
          <button
            onClick={() => navigate('/app/account')}
            className={cx(
              'flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold',
              reloginNeeded ? 'bg-warn/15 text-warn' : 'bg-pos/15 text-pos'
            )}
          >
            <span className={cx('h-1.5 w-1.5 rounded-full', reloginNeeded ? 'bg-warn' : 'bg-pos')} />
            {reloginNeeded ? 'Re-login' : zerodha ? 'Synced' : 'No broker'}
          </button>
        </div>
      </header>

      {!hasBroker && <BrokerNudge />}

      {lastSyncedAt && hasBroker && (
        <p className="px-4 pt-2 text-[11px] text-ink-muted">Last synced {relativeDay(lastSyncedAt)}</p>
      )}

      <main className="px-4 pt-2">
        <Outlet />
      </main>

      {/* bottom nav */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-canvas/90 backdrop-blur border-t border-line flex">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              cx(
                'flex-1 flex flex-col items-center gap-0.5 py-3 text-[11px] font-medium transition',
                isActive ? 'text-brand-soft' : 'text-ink-muted'
              )
            }
          >
            <span className="text-lg leading-none">{t.icon}</span>
            <span className="flex items-center gap-1">
              {t.label}
              {t.to === '/app' && pendingGateEvents.length > 0 && (
                <span className="h-1.5 w-1.5 rounded-full bg-warn" />
              )}
            </span>
          </NavLink>
        ))}
      </nav>

      <AddTradeFab />
      <AddTradeFlow />
      <DemoControls />
    </div>
    </AddTradeProvider>
  );
}
