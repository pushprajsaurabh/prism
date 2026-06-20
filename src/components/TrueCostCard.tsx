/**
 * True Cost Card — the product's signature surface (PRD J1 aha + F4.4).
 * Shows gross → minus all-in charges → true P&L + the rising MTF breakeven.
 * Can be locked (paywall teaser with blurred real numbers, PRD §F7.3).
 */
import { useState } from 'react';
import type { Position } from '@/types';
import { computeCharges, computeTruePnl } from '@/lib/charges';
import { inr, pnlColor, pct } from '@/lib/format';
import { Lock } from 'lucide-react';
import { Badge, Card, EstimateTag, cx } from './ui';
import { ChargeBreakdownSheet } from './ChargeBreakdownSheet';

export function TrueCostCard({
  position,
  locked,
  onUpgrade,
  emphatic,
}: {
  position: Position;
  locked?: boolean;
  onUpgrade?: () => void;
  emphatic?: boolean;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const breakdown = computeCharges(position);
  const truth = computeTruePnl(position, breakdown);
  const isMtf = position.product === 'MTF';

  return (
    <Card className={cx(emphatic && 'border-brand/50 ring-1 ring-brand/20')}>
      {/* header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base">{position.symbol}</span>
            <Badge tone={isMtf ? 'mtf' : 'neutral'}>{position.product}</Badge>
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            {position.qty} qty @ {inr(position.avgPrice, { decimals: 1 })} · {position.daysHeld}d held
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-muted">LTP</p>
          <p className="tabular text-sm">{inr(position.ltp, { decimals: 1 })}</p>
        </div>
      </div>

      {/* the waterfall: gross → charges → true */}
      <div className="mt-4 space-y-2">
        <Row label="Gross unrealized" value={inr(truth.gross, { sign: true })} valueClass={pnlColor(truth.gross)} />

        {locked ? (
          <LockedRows isMtf={isMtf} onUpgrade={onUpgrade} />
        ) : (
          <>
            {isMtf && breakdown.interestAccrued !== undefined && (
              <Row
                label={
                  <>
                    MTF interest accrued <EstimateTag onClick={() => setSheetOpen(true)} />
                  </>
                }
                value={inr(-breakdown.interestAccrued)}
                valueClass="text-neg"
                sub={`₹${breakdown.interestPerDay}/day on ${inr(breakdown.fundedAmount ?? 0)} funded`}
              />
            )}
            <Row
              label={
                <>
                  {isMtf ? 'Entry + exit charges' : 'All-in charges'} <EstimateTag onClick={() => setSheetOpen(true)} />
                </>
              }
              value={inr(-(truth.charges - (breakdown.interestAccrued ?? 0)))}
              valueClass="text-neg"
            />

            <div className="border-t border-line pt-2 mt-2 flex items-center justify-between">
              <span className="text-sm font-semibold">True P&L</span>
              <span className={cx('tabular text-lg font-bold', pnlColor(truth.truePnl))}>
                {inr(truth.truePnl, { sign: true })}
              </span>
            </div>
          </>
        )}
      </div>

      {/* breakeven strip */}
      {!locked && (
        <div className="mt-3 rounded-xl bg-canvas-elevated border border-line/60 px-3 py-2.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink-muted">Breakeven price</p>
            <p className="tabular text-sm font-semibold">{inr(truth.breakeven, { decimals: 1 })}</p>
          </div>
          {isMtf && truth.breakevenDrift ? (
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wide text-ink-muted">Rising</p>
              <p className="tabular text-sm font-semibold text-warn">
                +{inr(truth.breakevenDrift, { decimals: 2 })}/day
              </p>
            </div>
          ) : (
            <span className="text-xs text-ink-muted">
              {truth.breakeven <= position.ltp ? 'In the green after costs' : 'Below cost line'}
            </span>
          )}
        </div>
      )}

      {!locked && (
        <button
          onClick={() => setSheetOpen(true)}
          className="mt-3 text-xs text-brand-soft font-medium hover:underline"
        >
          See full charge itemization →
        </button>
      )}

      {locked && (
        <button
          onClick={onUpgrade}
          className="mt-3 w-full rounded-xl bg-brand/10 border border-brand/20 text-brand-soft text-sm font-semibold py-2.5 flex items-center justify-center gap-2 hover:bg-brand/15 transition-colors focus-ring"
        >
          <Lock size={13} strokeWidth={2.5} />
          Unlock true P&L
        </button>
      )}

      <ChargeBreakdownSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        position={position}
        breakdown={breakdown}
        truth={truth}
      />
    </Card>
  );
}

function Row({
  label,
  value,
  valueClass,
  sub,
}: {
  label: React.ReactNode;
  value: string;
  valueClass?: string;
  sub?: string;
}) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <span className="text-sm text-ink-muted">{label}</span>
        {sub && <p className="text-[11px] text-ink-muted/70 mt-0.5">{sub}</p>}
      </div>
      <span className={cx('tabular text-sm', valueClass)}>{value}</span>
    </div>
  );
}

function LockedRows({ isMtf, onUpgrade }: { isMtf: boolean; onUpgrade?: () => void }) {
  return (
    <div onClick={onUpgrade} className="cursor-pointer">
      {isMtf && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-ink-muted">MTF interest accrued</span>
          <span className="tabular text-sm text-neg blurred">−₹1,840</span>
        </div>
      )}
      <div className="flex items-center justify-between mt-2">
        <span className="text-sm text-ink-muted">All-in charges</span>
        <span className="tabular text-sm text-neg blurred">−₹2,317</span>
      </div>
      <div className="border-t border-line pt-2 mt-2 flex items-center justify-between">
        <span className="text-sm font-semibold">True P&L</span>
        <span className="tabular text-lg font-bold blurred text-pos">+₹4,021</span>
      </div>
    </div>
  );
}

export { pct };
