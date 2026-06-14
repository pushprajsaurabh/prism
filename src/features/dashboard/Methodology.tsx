/**
 * Methodology page (PRD §F4.4) — trust through transparency, not false precision.
 * Formulas, rates, schedule versions, exclusions, expected variance.
 */
import { useNavigate } from 'react-router-dom';
import { FEE_SCHEDULES } from '@/lib/feeSchedules';
import { Badge, Card, SectionTitle } from '@/components/ui';

const EXCLUSIONS = ['Account maintenance (AMC)', 'Payment gateway fees', 'Ledger penalties / interest on debit'];

export function Methodology() {
  const navigate = useNavigate();
  return (
    <div className="pb-8">
      <button onClick={() => navigate(-1)} className="text-sm text-ink-muted mt-3">← Back</button>
      <h1 className="text-2xl font-bold mt-3">How we compute charges</h1>
      <p className="text-sm text-ink-muted mt-1">
        Every figure is an estimate from versioned fee schedules + daily accrual, labelled clearly and reconciled
        when you upload broker documents. We never show a P&L we don't believe.
      </p>

      <SectionTitle>MTF interest — the crown jewel</SectionTitle>
      <Card>
        <p className="text-sm leading-relaxed">
          For each MTF position, per calendar day:
        </p>
        <pre className="mt-2 rounded-lg bg-canvas-raised p-3 text-xs font-mono text-brand-soft whitespace-pre-wrap">
funded = max(0, cost − your_margin)
interest/day = funded × daily_rate
breakeven = (cost + all_charges) / qty</pre>
        <p className="text-xs text-ink-muted mt-2">
          Zerodha: 0.04%/day from T+1, incl. weekends/holidays. Dhan: slab-based from ~0.0342%/day. Where the
          broker doesn't expose per-scrip funded amount, we derive it from margin rules and mark it estimated.
        </p>
        <p className="text-xs text-ink-muted mt-2">Expected variance vs broker ledger: &lt; ±3% until reconciled.</p>
      </Card>

      <SectionTitle>Active fee schedules</SectionTitle>
      <div className="space-y-2">
        {Object.values(FEE_SCHEDULES).map((s) => (
          <Card key={s.version}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold capitalize">
                {s.broker} · {s.product}
              </span>
              <Badge>{s.version}</Badge>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-ink-muted">
              <Line k="Brokerage" v={s.brokerage.flat !== undefined ? `₹${s.brokerage.flat}` : `${(s.brokerage.pct! * 100).toFixed(2)}% · cap ₹${s.brokerage.cap}`} />
              <Line k="STT" v={`${(s.stt * 100).toFixed(2)}%`} />
              <Line k="Stamp duty" v={`${(s.stampDuty * 100).toFixed(3)}%`} />
              <Line k="GST" v={`${(s.gst * 100).toFixed(0)}%`} />
              {s.mtfDailyRate && <Line k="MTF interest" v={`${(s.mtfDailyRate * 100).toFixed(3)}%/day`} />}
              {s.dpCharge && <Line k="DP charge" v={`₹${s.dpCharge} + GST`} />}
              {s.pledgeCharge && <Line k="Pledge" v={`₹${s.pledgeCharge} + GST`} />}
            </div>
            <p className="text-[11px] text-ink-muted mt-2">Effective {s.effectiveFrom}</p>
          </Card>
        ))}
      </div>

      <SectionTitle>What we exclude</SectionTitle>
      <Card>
        <ul className="space-y-1.5 text-sm text-ink-muted">
          {EXCLUSIONS.map((e) => (
            <li key={e} className="flex gap-2">
              <span>·</span>
              <span>{e} <span className="text-[11px]">(account-level, not attributable to a scrip)</span></span>
            </li>
          ))}
        </ul>
      </Card>

      <p className="text-center text-[11px] text-ink-muted mt-6">
        See a mismatch? Upload a contract note and we'll reconcile to actuals.
      </p>
    </div>
  );
}

function Line({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span>{k}</span>
      <span className="tabular text-ink-soft">{v}</span>
    </div>
  );
}
