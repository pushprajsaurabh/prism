/** Trades page — Open / Closed tabs + NEEDS_REVIEW queue (PRD §F2.4). */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Lock, Plus } from 'lucide-react';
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
        <h1 className="text-xl font-bold mt-1 text-ink">Trades</h1>
        <Card className="mt-6 text-center">
          <p className="font-semibold text-ink">No trades logged yet</p>
          <p className="text-sm text-ink-muted mt-1">Log a buy or sell and it'll show up here.</p>
          <Button full className="mt-4" onClick={() => openAddTrade({ mode: 'choose' })}>
            <Plus size={14} className="inline mr-1.5 -mt-0.5" />
            Log a trade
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
      <div className="flex items-center justify-between mt-1 mb-4">
        <h1 className="text-xl font-bold text-ink">Trades</h1>
        <button
          onClick={() => openAddTrade({ mode: 'choose' })}
          className="flex items-center gap-1.5 text-sm text-brand-soft font-semibold hover:text-brand transition-colors focus-ring rounded"
        >
          <Plus size={14} strokeWidth={2.5} />
          Log trade
        </button>
      </div>

      {needsReview.length > 0 && (
        <button className="w-full text-left mb-3" onClick={() => navigate('/import')}>
          <Card accent="warn" className="flex items-start gap-3">
            <AlertTriangle size={15} className="text-warn mt-0.5 shrink-0" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <Badge tone="warn">Needs review</Badge>
                <span className="text-sm font-semibold text-ink-soft">{needsReview[0].symbol}</span>
              </div>
              <p className="text-xs text-ink-muted leading-snug">
                Ambiguous change — import tradebook for exact fills.
              </p>
            </div>
            <span className="text-xs text-brand-soft font-semibold shrink-0 mt-0.5">Import →</span>
          </Card>
        </button>
      )}

      {/* Segment control */}
      <div className="flex gap-1 bg-canvas-elevated rounded-xl p-1">
        {(['open', 'closed'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cx(
              'flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition-all duration-150 focus-ring',
              tab === t ? 'bg-brand text-white shadow-glow' : 'text-ink-muted hover:text-ink-soft'
            )}
          >
            {t} ({t === 'open' ? openPositions.length : closed.length})
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-2">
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
                className="w-full rounded-xl border border-dashed border-line py-4 text-sm text-ink-muted hover:border-brand/30 transition-colors focus-ring"
              >
                <Lock size={12} className="inline mr-1.5 -mt-0.5 text-brand-soft" />
                History beyond {ent.historyDays} days —{' '}
                <span className="text-brand-soft font-semibold">unlock with Pro</span>
              </button>
            )}
          </>
        )}
      </div>

      {tab === 'closed' && ent.charges && closed.length > 0 && (
        <p className="text-center text-[11px] text-ink-subtle mt-6">
          Total gross this window:{' '}
          {inr(
            closed.reduce((s, p) => {
              const exit = p.exitPrice ?? p.ltp;
              return s + (exit - p.avgPrice) * p.qty;
            }, 0),
            { sign: true }
          )}
        </p>
      )}
    </div>
  );
}
