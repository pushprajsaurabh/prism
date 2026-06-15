/** Trades page — Open / Closed tabs + NEEDS_REVIEW queue (PRD §F2.4). */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/state/store';
import { entitlements } from '@/lib/entitlements';
import { Badge, Button, Card, cx } from '@/components/ui';
import { inr } from '@/lib/format';
import { useAddTrade } from '@/features/trades/AddTradeContext';
import { PositionRow } from './PositionRow';
import { ClosedTradeRow } from './ClosedTradeRow';

export function Trades() {
  const navigate = useNavigate();
  const { openPositions, closedPositions, needsReview, subscription } = useStore();
  const { open: openAddTrade } = useAddTrade();
  const ent = entitlements(subscription.tier);
  const [tab, setTab] = useState<'open' | 'closed'>('open');

  if (openPositions.length === 0 && closedPositions.length === 0) {
    return (
      <div className="pb-4">
        <h1 className="text-2xl font-bold mt-3">Trades</h1>
        <Card className="mt-6 text-center">
          <p className="font-semibold">No trades logged yet</p>
          <p className="text-sm text-ink-muted mt-1">Log a buy or sell and it'll show up here, open and closed.</p>
          <Button full className="mt-4" onClick={() => openAddTrade({ mode: 'choose' })}>
            ＋ Log a trade
          </Button>
        </Card>
      </div>
    );
  }

  const closed = ent.historyDays === Infinity
    ? closedPositions
    : closedPositions.filter((p) => {
        if (!p.closedAt) return false;
        const days = (Date.now() - new Date(p.closedAt).getTime()) / 86400000;
        return days <= ent.historyDays;
      });

  return (
    <div className="pb-4">
      <div className="flex items-center justify-between mt-3">
        <h1 className="text-2xl font-bold">Trades</h1>
        <button onClick={() => openAddTrade({ mode: 'choose' })} className="text-sm text-brand-soft font-semibold">
          ＋ Log a trade
        </button>
      </div>

      {needsReview.length > 0 && (
        <Card className="mt-4 border-warn/40 bg-warn/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge tone="warn">Needs review</Badge>
              <span className="text-sm font-semibold">{needsReview[0].symbol}</span>
            </div>
            <button onClick={() => navigate('/import')} className="text-xs text-brand-soft font-semibold">
              Import to fix →
            </button>
          </div>
          <p className="text-xs text-ink-muted mt-2">
            Both a buy and a sell may have happened while you were away — we won't guess the sequence. Import your
            Console tradebook for the exact fills.
          </p>
        </Card>
      )}

      <div className="mt-4 flex gap-1 bg-canvas-raised rounded-xl p-1">
        {(['open', 'closed'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cx(
              'flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition',
              tab === t ? 'bg-brand text-white' : 'text-ink-muted'
            )}
          >
            {t} ({t === 'open' ? openPositions.length : closed.length})
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {tab === 'open' &&
          openPositions.map((p) => <PositionRow key={p.id} position={p} locked={!ent.charges} />)}
        {tab === 'closed' && (
          <>
            {closed.map((p) => (
              <ClosedTradeRow key={p.id} position={p} locked={!ent.charges} />
            ))}
            {ent.historyDays !== Infinity && (
              <button
                onClick={() => navigate('/upgrade')}
                className="w-full rounded-xl border border-dashed border-line py-4 text-sm text-ink-muted"
              >
                🔒 History beyond {ent.historyDays} days — <span className="text-brand-soft">unlock with Pro</span>
              </button>
            )}
          </>
        )}
      </div>

      {tab === 'closed' && ent.charges && (
        <p className="text-center text-[11px] text-ink-muted mt-6">
          Total true realized this window:{' '}
          {inr(
            closed.reduce((s, p) => {
              const exit = p.exitPrice ?? p.ltp;
              return s + (exit - p.avgPrice) * p.qty;
            }, 0),
            { sign: true }
          )}{' '}
          gross
        </p>
      )}
    </div>
  );
}
