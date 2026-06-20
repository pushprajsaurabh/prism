/**
 * Empty-portfolio "Prism is ready" state (PRD J1.6).
 * Reached when the user chose to enter trades manually (no broker). Explains the
 * log-it-yourself loop and shows a sample True Cost Card so the value is legible.
 */
import { useStore } from '@/state/store';
import { Button, Card } from '@/components/ui';
import { TrueCostCard } from '@/components/TrueCostCard';
import type { Position } from '@/types';

const DEMO: Position = {
  id: 'demo',
  accountId: 'demo',
  broker: 'zerodha',
  symbol: 'DEMO · INFY',
  name: 'Sample position',
  exchange: 'NSE',
  product: 'MTF',
  status: 'open',
  qty: 50,
  avgPrice: 1500,
  ltp: 1542.8,
  openedAt: new Date().toISOString(),
  lots: [],
  marginContributed: 18750,
  daysHeld: 12,
};

export function ArmedState() {
  const { finishOnboarding } = useStore();
  return (
    <div className="flex-1 flex flex-col px-6 pt-4 pb-8">
      <div className="text-center mb-6">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-brand/10 border border-brand/20 grid place-items-center mb-4">
          <svg width="30" height="30" viewBox="0 0 22 22" fill="none" aria-hidden>
            <polygon points="11,2 20,18 2,18" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinejoin="round" />
            <line x1="11" y1="2" x2="11" y2="18" stroke="#818cf8" strokeWidth="1.5" opacity="0.6" />
            <line x1="11" y1="18" x2="6" y2="10" stroke="#818cf8" strokeWidth="1" opacity="0.4" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold">Prism is ready</h1>
        <p className="mt-2 text-ink-muted text-sm">
          You'll log trades yourself — it takes about 20 seconds each, and Prism handles the true cost, the
          breakeven, and the coaching. Connect a broker anytime to make it automatic.
        </p>
      </div>

      <p className="text-xs uppercase tracking-wider text-ink-muted font-semibold mb-2">
        Here's what you'll see — on a sample position
      </p>
      <TrueCostCard position={DEMO} emphatic />

      <div className="mt-5 space-y-3 text-sm">
        <Step n={1} title="You log a trade" body="Tap + and enter what you bought or sold. Buy, add, or sell — partial or full." />
        <Step n={2} title="Prism asks why" body="A quick journal captures your thesis. Skippable — you can add it later." />
        <Step n={3} title="You see the truth" body="True P&L after every charge, plus coaching on your patterns." />
      </div>

      <div className="mt-4 rounded-xl bg-brand/10 border border-brand/30 p-3 text-xs text-ink-muted">
        Prefer automatic? Connect Zerodha or Dhan anytime from the home screen — <strong className="text-ink-soft">Dhan
        needs no daily login</strong>.
      </div>

      <div className="flex-1" />
      <Button full className="mt-6" onClick={finishOnboarding}>
        Log my first trade
      </Button>
    </div>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <Card className="flex gap-3 items-start">
      <span className="h-6 w-6 shrink-0 rounded-full bg-brand/20 text-brand-soft grid place-items-center text-xs font-bold">
        {n}
      </span>
      <div>
        <p className="font-semibold text-sm">{title}</p>
        <p className="text-xs text-ink-muted">{body}</p>
      </div>
    </Card>
  );
}
