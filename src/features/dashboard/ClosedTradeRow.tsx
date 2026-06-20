/** Compact closed-trade row → taps through to detail / post-mortem. */
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Position } from '@/types';
import { computeCharges, computeTruePnl } from '@/lib/charges';
import { inr, pnlColor, shortDate } from '@/lib/format';
import { Badge, cx } from '@/components/ui';

export function ClosedTradeRow({ position, locked }: { position: Position; locked?: boolean }) {
  const navigate = useNavigate();
  const t = computeTruePnl(position, computeCharges(position));

  return (
    <button
      onClick={() => navigate(`/app/position/${position.id}`)}
      className="w-full text-left"
    >
      <div className="rounded-2xl bg-canvas-card border border-line p-4 shadow-card active:scale-[0.975] transition-transform duration-100 focus-ring flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-ink">{position.symbol}</span>
            <Badge tone={position.product === 'MTF' ? 'mtf' : 'neutral'}>{position.product}</Badge>
            {position.ideaSource === 'Social media' && <Badge tone="neg">social</Badge>}
          </div>
          <p className="text-xs text-ink-muted">
            {position.strategyTag}
            {position.strategyTag && position.closedAt ? ' · ' : ''}
            {position.closedAt ? shortDate(position.closedAt) : ''}
            {' · '}
            {position.daysHeld}d
          </p>
        </div>
        <div className="flex items-center gap-2 ml-3">
          <div className="text-right">
            {locked ? (
              <p className="tabular text-sm font-bold blurred text-pos">+₹2,110</p>
            ) : (
              <p className={cx('tabular text-sm font-bold', pnlColor(t.truePnl))}>
                {inr(t.truePnl, { sign: true })}
              </p>
            )}
            <p className="text-[11px] text-ink-muted text-right">true P&L</p>
          </div>
          <ChevronRight size={14} className="text-ink-subtle shrink-0 -mr-1" />
        </div>
      </div>
    </button>
  );
}
