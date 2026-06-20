import { useState } from 'react';
import { useStore } from '@/state/store';
import { Button, Card, Sheet, cx } from '@/components/ui';
import type { Broker } from '@/types';

export function ConnectStep() {
  const { connect, setOnboardingStage } = useStore();
  const [active, setActive] = useState<Broker | null>(null);
  const [connecting, setConnecting] = useState<Broker | null>(null);
  const [token, setToken] = useState('');

  async function doConnect(broker: Broker) {
    setConnecting(broker);
    await connect(broker);
    setConnecting(null);
    setActive(null);
    setOnboardingStage('syncing');
  }

  return (
    <div className="flex-1 flex flex-col px-6 pt-6 pb-8">
      <h1 className="text-2xl font-bold">Connect your broker</h1>
      <p className="mt-1 text-ink-muted">
        Read-only. We never place orders, move money, or see your password.
      </p>

      <div className="mt-8 flex-1 space-y-3">
        <BrokerCard
          name="Zerodha"
          sub="Kite Connect · daily re-login"
          accent="#387ed1"
          loading={connecting === 'zerodha'}
          onClick={() => setActive('zerodha')}
        />
        <BrokerCard
          name="Dhan"
          sub="Paste access token · valid up to 30 days"
          accent="#1b9e8a"
          loading={connecting === 'dhan'}
          onClick={() => setActive('dhan')}
        />

        <button
          onClick={() => setOnboardingStage('syncing')}
          className="w-full text-center text-sm text-brand-soft font-semibold hover:text-brand pt-3"
        >
          I'll enter trades manually →
        </button>
        <p className="text-center text-[11px] text-ink-muted -mt-1">
          No broker now — log trades yourself and connect anytime.
        </p>
      </div>

      <div className="rounded-xl bg-canvas-raised border border-line p-3 text-xs text-ink-muted">
        Your free plan includes <strong>one</strong> broker. Tokens are encrypted server-side and never
        stored on this device.
      </div>

      {/* Zerodha explainer sheet — the honest pre-redirect screen (PRD J1) */}
      <Sheet open={active === 'zerodha'} onClose={() => setActive(null)} title="Connecting Zerodha">
        <ul className="space-y-3 text-sm">
          <Point>You'll be sent to Zerodha's own Kite login — we never see your password.</Point>
          <Point>
            We request <strong>read-only</strong> access. Prism cannot place, modify, or cancel orders.
          </Point>
          <Point>
            You'll re-login each visit. <span className="text-ink-muted">That's a Zerodha exchange rule, not ours —
            tokens expire every morning.</span>
          </Point>
        </ul>
        <Button full className="mt-5" onClick={() => doConnect('zerodha')}>
          {connecting === 'zerodha' ? 'Redirecting to Kite…' : 'Continue to Zerodha login'}
        </Button>
      </Sheet>

      {/* Dhan token paste flow */}
      <Sheet open={active === 'dhan'} onClose={() => setActive(null)} title="Connect Dhan">
        <ol className="space-y-2 text-sm text-ink-muted list-decimal list-inside mb-4">
          <li>Open Dhan web → Profile → DhanHQ Access Token</li>
          <li>Generate a token (pick <strong>30-day</strong> validity)</li>
          <li>Paste it below — we'll validate it instantly</li>
        </ol>
        <textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="eyJ0eXAiOiJKV1QiLCJhbGc…"
          className="w-full h-24 rounded-xl bg-canvas-raised border border-line p-3 text-xs font-mono resize-none"
        />
        <Button full className="mt-4" disabled={token.length < 8 && connecting !== 'dhan'} onClick={() => doConnect('dhan')}>
          {connecting === 'dhan' ? 'Validating token…' : 'Connect Dhan'}
        </Button>
        <p className="mt-2 text-[11px] text-ink-muted text-center">
          Long-lived token — no daily re-login. We'll remind you 3 days before it expires.
        </p>
      </Sheet>
    </div>
  );
}

function BrokerCard({
  name,
  sub,
  accent,
  loading,
  onClick,
}: {
  name: string;
  sub: string;
  accent: string;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <Card onClick={onClick} className="flex items-center gap-3">
      <div
        className="h-11 w-11 rounded-xl grid place-items-center font-bold text-white"
        style={{ background: accent }}
      >
        {name[0]}
      </div>
      <div className="flex-1">
        <p className="font-semibold">{name}</p>
        <p className="text-xs text-ink-muted">{sub}</p>
      </div>
      <span className={cx('text-ink-muted', loading && 'animate-pulse')}>{loading ? '…' : '›'}</span>
    </Card>
  );
}

function Point({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <svg className="shrink-0 mt-0.5 text-pos" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      <span>{children}</span>
    </li>
  );
}
