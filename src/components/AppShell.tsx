/** App shell: sticky header, routed content, bottom tab nav with proper SVG icons. */
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, Sparkles, CircleUser, Wifi, WifiOff, RotateCcw } from 'lucide-react';
import { useStore } from '@/state/store';
import { relativeDay } from '@/lib/format';
import { Badge, cx } from './ui';
import { DemoControls } from './DemoControls';
import { AddTradeProvider } from '@/features/trades/AddTradeContext';
import { AddTradeFlow } from '@/features/trades/AddTradeFlow';
import { AddTradeFab } from '@/features/trades/AddTradeFab';
import { BrokerNudge } from '@/features/trades/BrokerNudge';

const TABS = [
  { to: '/app', label: 'Home', Icon: LayoutDashboard, end: true },
  { to: '/app/trades', label: 'Trades', Icon: ArrowLeftRight, end: false },
  { to: '/app/coach', label: 'Coach', Icon: Sparkles, end: false },
  { to: '/app/account', label: 'You', Icon: CircleUser, end: false },
];

export function AppShell() {
  const { brokers, lastSyncedAt, subscription, pendingGateEvents, hasBroker } = useStore();
  const navigate = useNavigate();
  const zerodha = brokers.find((b) => b.broker === 'zerodha');
  const reloginNeeded = zerodha?.connectionHealth === 'relogin_needed';

  return (
    <AddTradeProvider>
      <div className="app-frame pb-20">
        {/* Top header */}
        <header className="sticky top-0 z-30 bg-canvas/80 backdrop-blur-md border-b border-line px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate('/app')}
            className="flex items-center gap-2.5 focus-ring rounded-lg px-1"
          >
            <PrismLogo />
            <span className="font-bold tracking-tight text-ink">Prism</span>
          </button>

          <div className="flex items-center gap-2">
            {subscription.tier === 'trial' && (
              <Badge tone="brand">Trial · {subscription.trialDay}d</Badge>
            )}
            {subscription.tier === 'free' && <Badge tone="neutral">Free</Badge>}
            {subscription.tier === 'pro' && <Badge tone="pos">Pro</Badge>}

            <SyncPill reloginNeeded={reloginNeeded} hasBroker={hasBroker} onClick={() => navigate('/app/account')} />
          </div>
        </header>

        {!hasBroker && <BrokerNudge />}

        {lastSyncedAt && hasBroker && (
          <p className="px-4 pt-2 pb-0 text-[11px] text-ink-muted">
            Synced {relativeDay(lastSyncedAt)}
          </p>
        )}

        <main className="px-4 pt-3">
          <Outlet />
        </main>

        {/* Bottom tab nav */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-canvas-card/90 backdrop-blur-md border-t border-line">
          <div className="flex pb-safe">
            {TABS.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cx(
                    'flex-1 flex flex-col items-center gap-1 pt-3 pb-2 relative focus-ring transition-all duration-150',
                    isActive ? 'text-brand-soft' : 'text-ink-muted hover:text-ink-soft'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative">
                      <Icon
                        size={22}
                        strokeWidth={isActive ? 2.5 : 1.75}
                        className="transition-all duration-150"
                      />
                      {to === '/app' && pendingGateEvents.length > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-warn border border-canvas-card" />
                      )}
                    </span>
                    <span className={cx('text-[10px] font-semibold tracking-wide transition-all duration-150')}>
                      {label}
                    </span>
                    {isActive && (
                      <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-brand" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        <AddTradeFab />
        <AddTradeFlow />
        <DemoControls />
      </div>
    </AddTradeProvider>
  );
}

function PrismLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <polygon points="11,2 20,18 2,18" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinejoin="round" />
      <line x1="11" y1="2" x2="11" y2="18" stroke="#818cf8" strokeWidth="1.5" opacity="0.6" />
      <line x1="11" y1="18" x2="6" y2="10" stroke="#818cf8" strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

function SyncPill({
  reloginNeeded,
  hasBroker,
  onClick,
}: {
  reloginNeeded: boolean;
  hasBroker: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-150 focus-ring',
        reloginNeeded
          ? 'bg-warn-muted text-warn border border-warn/20'
          : hasBroker
            ? 'bg-pos-muted text-pos border border-pos/20'
            : 'bg-canvas-elevated text-ink-muted border border-line'
      )}
    >
      {reloginNeeded ? (
        <>
          <RotateCcw size={11} strokeWidth={2.5} />
          Re-login
        </>
      ) : hasBroker ? (
        <>
          <Wifi size={11} strokeWidth={2.5} />
          Synced
        </>
      ) : (
        <>
          <WifiOff size={11} strokeWidth={2} />
          No broker
        </>
      )}
    </button>
  );
}
