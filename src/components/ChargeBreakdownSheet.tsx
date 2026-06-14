/** Full itemized charge breakdown + methodology link (PRD §F4.4). */
import { Link } from 'react-router-dom';
import type { ChargeBreakdown, Position } from '@/types';
import type { TruePnl } from '@/lib/charges';
import { getFeeSchedule } from '@/lib/feeSchedules';
import { inr } from '@/lib/format';
import { Badge, Sheet } from './ui';

export function ChargeBreakdownSheet({
  open,
  onClose,
  position,
  breakdown,
  truth,
}: {
  open: boolean;
  onClose: () => void;
  position: Position;
  breakdown: ChargeBreakdown;
  truth: TruePnl;
}) {
  const schedule = getFeeSchedule(position.broker, position.product);
  return (
    <Sheet open={open} onClose={onClose} title={`${position.symbol} — charge breakdown`}>
      <div className="flex items-center gap-2 mb-4">
        <Badge tone="mtf">{position.product}</Badge>
        <Badge tone="warn">Estimated</Badge>
        <span className="text-xs text-ink-muted">schedule {schedule.version}</span>
      </div>

      <div className="space-y-1.5">
        {breakdown.lines.map((l) => (
          <div key={l.key} className="flex items-baseline justify-between py-1 border-b border-line/50">
            <div>
              <p className="text-sm">{l.label}</p>
              {l.rate && <p className="text-[11px] text-ink-muted">{l.rate}</p>}
            </div>
            <span className="tabular text-sm">{inr(l.amount, { decimals: 2 })}</span>
          </div>
        ))}

        {breakdown.projectedExitCharges !== undefined && (
          <div className="flex items-baseline justify-between py-1 border-b border-line/50">
            <p className="text-sm text-ink-muted">Projected exit charges</p>
            <span className="tabular text-sm text-ink-muted">{inr(breakdown.projectedExitCharges, { decimals: 2 })}</span>
          </div>
        )}
      </div>

      <div className="mt-4 rounded-xl bg-canvas-raised p-3 space-y-2">
        <Line label="Total charges" value={inr(truth.charges, { decimals: 2 })} />
        <Line label="Gross P&L" value={inr(truth.gross, { sign: true })} />
        <div className="border-t border-line pt-2 flex justify-between">
          <span className="font-semibold text-sm">True P&L</span>
          <span className="tabular font-bold">{inr(truth.truePnl, { sign: true })}</span>
        </div>
        {truth.chargesPctOfGross !== undefined && (
          <p className="text-[11px] text-ink-muted pt-1">
            Charges ate {truth.chargesPctOfGross}% of your gross profit.
          </p>
        )}
      </div>

      <Link
        to="/methodology"
        onClick={onClose}
        className="mt-4 block text-center text-sm text-brand-soft font-medium hover:underline"
      >
        How we compute this →
      </Link>
      <p className="mt-3 text-[11px] text-ink-muted text-center">
        Figures are estimates from versioned fee schedules. Upload a contract note to reconcile to actuals.
      </p>
    </Sheet>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="tabular text-sm">{value}</span>
    </div>
  );
}
