/** Compact open-position row → taps through to position detail. */
import { useNavigate } from 'react-router-dom';
import { PenLine, ChevronRight } from 'lucide-react';
import type { Position } from '@/types';
import { computeCharges, computeTruePnl } from '@/lib/charges';
import { inr, pnlColor } from '@/lib/format';
import { Badge, cx } from '@/components/ui';

export function PositionRow({ position, locked }: { position: Position; locked?: boolean }) {
  const navigate = useNavigate();
  const b = computeCharges(position);
  const t = computeTruePnl(position, b);
  const isMtf = position.product === 'MTF';
  const missingThesis = !(position.thesis && position.thesis.trim().length >= 10);

  return (
    <button
      onClick={() => navigate(`/app/position/${position.id}`)}
      className="w-full text-left group"
    >
      <div className={cx(
        'rounded-2xl bg-canvas-card border p-4 shadow-card transition-all duration-150',
        'active:scale-[0.975] focus-ring',
        isMtf ? 'border-warn/20' : 'border-line',
      )}>
        {/* Left accent bar for MTF */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-ink text-base">{position.symbol}</span>
              <Badge tone={isMtf ? 'mtf' : 'neutral'}>{position.product}</Badge>
              {isMtf && b.interestPerDay ? (
                <span className="text-[11px] text-warn font-semibold">₹{b.interestPerDay}/d</span>
              ) : null}
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span className="tabular">{position.qty} @ {inr(position.avgPrice, { decimals: 1 })}</span>
              <span className="text-ink-subtle">·</span>
              <span>{position.daysHeld}d held</span>
              {missingThesis && (
                <>
                  <span className="text-ink-subtle">·</span>
                  <span className="flex items-center gap-0.5 text-brand-soft font-medium">
                    <PenLine size={10} strokeWidth={2} />
                    add why
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="text-right flex items-center gap-2">
            <div>
              {locked ? (
                <p className="tabular text-sm font-bold blurred text-pos">+₹1,240</p>
              ) : (
                <>
                  <p className={cx('tabular text-sm font-bold', pnlColor(t.truePnl))}>
                    {inr(t.truePnl, { sign: true })}
                  </p>
                  <p className="text-[11px] text-ink-muted text-right">
                    true · <span className="tabular">{inr(t.gross, { sign: true })}</span> gross
                  </p>
                </>
              )}
            </div>
            <ChevronRight size={14} className="text-ink-subtle shrink-0 -mr-1" />
          </div>
        </div>
      </div>
    </button>
  );
}
