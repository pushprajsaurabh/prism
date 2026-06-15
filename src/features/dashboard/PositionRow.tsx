/** Compact open-position row → taps through to position detail. */
import { useNavigate } from 'react-router-dom';
import type { Position } from '@/types';
import { computeCharges, computeTruePnl } from '@/lib/charges';
import { inr, pnlColor } from '@/lib/format';
import { Badge, Card, cx } from '@/components/ui';

export function PositionRow({ position, locked }: { position: Position; locked?: boolean }) {
  const navigate = useNavigate();
  const b = computeCharges(position);
  const t = computeTruePnl(position, b);
  const isMtf = position.product === 'MTF';

  return (
    <Card onClick={() => navigate(`/app/position/${position.id}`)} className="flex items-center justify-between py-3">
      <div>
        <div className="flex items-center gap-2">
          <span className="font-semibold">{position.symbol}</span>
          <Badge tone={isMtf ? 'mtf' : 'neutral'}>{position.product}</Badge>
          {isMtf && b.interestPerDay ? (
            <span className="text-[11px] text-warn">₹{b.interestPerDay}/day</span>
          ) : null}
        </div>
        <p className="text-xs text-ink-muted mt-0.5">
          {position.qty} @ {inr(position.avgPrice, { decimals: 1 })} · {position.daysHeld}d
          {!(position.thesis && position.thesis.trim().length >= 10) && (
            <span className="ml-2 text-brand-soft">· ✍️ add why</span>
          )}
        </p>
      </div>
      <div className="text-right">
        {locked ? (
          <p className="tabular text-sm font-semibold blurred text-pos">+₹1,240</p>
        ) : (
          <>
            <p className={cx('tabular text-sm font-semibold', pnlColor(t.truePnl))}>
              {inr(t.truePnl, { sign: true })}
            </p>
            <p className="text-[11px] text-ink-muted">true · gross {inr(t.gross, { sign: true })}</p>
          </>
        )}
      </div>
    </Card>
  );
}
