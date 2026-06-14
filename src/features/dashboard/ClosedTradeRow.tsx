/** Compact closed-trade row → taps through to detail / post-mortem. */
import { useNavigate } from 'react-router-dom';
import type { Position } from '@/types';
import { computeCharges, computeTruePnl } from '@/lib/charges';
import { inr, pnlColor, shortDate } from '@/lib/format';
import { Badge, Card, cx } from '@/components/ui';

export function ClosedTradeRow({ position, locked }: { position: Position; locked?: boolean }) {
  const navigate = useNavigate();
  const t = computeTruePnl(position, computeCharges(position));

  return (
    <Card onClick={() => navigate(`/app/position/${position.id}`)} className="flex items-center justify-between py-3">
      <div>
        <div className="flex items-center gap-2">
          <span className="font-semibold">{position.symbol}</span>
          <Badge tone={position.product === 'MTF' ? 'mtf' : 'neutral'}>{position.product}</Badge>
          {position.ideaSource === 'Social media' && <Badge tone="neg">social</Badge>}
        </div>
        <p className="text-xs text-ink-muted mt-0.5">
          {position.strategyTag} · {position.closedAt ? shortDate(position.closedAt) : ''}
        </p>
      </div>
      <div className="text-right">
        {locked ? (
          <p className="tabular text-sm font-semibold blurred">+₹2,110</p>
        ) : (
          <p className={cx('tabular text-sm font-semibold', pnlColor(t.truePnl))}>
            {inr(t.truePnl, { sign: true })}
          </p>
        )}
        <p className="text-[11px] text-ink-muted">{position.daysHeld}d held</p>
      </div>
    </Card>
  );
}
