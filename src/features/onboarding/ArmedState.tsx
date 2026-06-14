/**
 * Empty-portfolio "Prism is armed" state (PRD J1.6).
 * For users with no holdings/trades — explains what happens on the next trade
 * and shows a sample True Cost Card on a demo position so value is legible.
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
        <div className="mx-auto h-16 w-16 rounded-2xl bg-brand/15 grid place-items-center text-brand text-2xl mb-4">
          ◭
        </div>
        <h1 className="text-2xl font-bold">Prism is armed</h1>
        <p className="mt-2 text-ink-muted text-sm">
          No positions yet — that's fine. The moment you place your next trade on your broker, Prism captures it,
          asks why you took it, and starts tracking its true cost.
        </p>
      </div>

      <p className="text-xs uppercase tracking-wider text-ink-muted font-semibold mb-2">
        Here's what you'll see — on a sample position
      </p>
      <TrueCostCard position={DEMO} emphatic />

      <div className="mt-5 space-y-3 text-sm">
        <Step n={1} title="You trade on your broker" body="Buy or sell on Kite or Dhan, as usual." />
        <Step n={2} title="Prism detects it" body="We sync the fill and ask you to journal — in under a minute." />
        <Step n={3} title="You see the truth" body="True P&L after every charge, plus weekly coaching on your patterns." />
      </div>

      <div className="flex-1" />
      <Button full className="mt-6" onClick={finishOnboarding}>
        Take me in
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
