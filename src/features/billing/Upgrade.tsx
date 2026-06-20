/**
 * J4 — Upgrade (PRD §7 J4, §13 pricing). Personalized value-evidence header,
 * Pro Monthly ₹399 / Annual ₹2,999 (founding-member ₹1,999), Razorpay-mock checkout.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/state/store';
import { createSubscription } from '@/api';
import { chargesByCategory } from '@/lib/analytics';
import { inr } from '@/lib/format';
import { Check, ChevronLeft, Gem } from 'lucide-react';
import { Badge, Button, Card, Sheet, cx } from '@/components/ui';

export function Upgrade() {
  const navigate = useNavigate();
  const { openPositions, closedPositions, subscription, upgrade } = useStore();
  const [plan, setPlan] = useState<'monthly' | 'annual'>('annual');
  const [paying, setPaying] = useState(false);
  const [checkout, setCheckout] = useState(false);

  const totalCharges = chargesByCategory([...openPositions, ...closedPositions]).reduce((s, c) => s + c.amount, 0);
  const tradeCount = openPositions.length + closedPositions.length;
  const daysLeft = Math.max(0, subscription.trialLengthDays - subscription.trialDay);

  async function pay() {
    setPaying(true);
    await createSubscription(plan);
    upgrade(plan);
    setPaying(false);
    setCheckout(false);
    navigate('/app');
  }

  return (
    <div className="pb-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-ink-muted mt-3 hover:text-ink-soft transition-colors focus-ring rounded">
        <ChevronLeft size={14} />Back
      </button>

      {/* value evidence */}
      <div className="mt-4 text-center">
        {subscription.tier === 'trial' && daysLeft <= 4 && (
          <Badge tone="warn" className="mb-2">{daysLeft} days left in trial</Badge>
        )}
        <h1 className="text-2xl font-bold leading-tight">
          Prism has tracked <span className="text-brand-soft">{inr(Math.round(totalCharges))}</span> in charges
          <br />across {tradeCount} trades you'd otherwise not see.
        </h1>
        <p className="text-sm text-ink-muted mt-2">
          Keep your true P&L, MTF interest tracker, analytics and AI coach. One avoided mistake pays for months.
        </p>
      </div>

      {/* plans */}
      <div className="mt-6 space-y-3">
        <PlanCard
          active={plan === 'annual'}
          onClick={() => setPlan('annual')}
          title="Pro Annual"
          price="₹2,999"
          per="/year"
          sub="₹250/mo · 2 months free + price-lock"
          flag="Best value · 37% off"
        />
        <PlanCard
          active={plan === 'monthly'}
          onClick={() => setPlan('monthly')}
          title="Pro Monthly"
          price="₹399"
          per="/month"
          sub="Cancel anytime"
        />
      </div>

      {/* founding member */}
      <Card className="mt-3 bg-brand/5 border-brand/30">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
            <Gem size={14} className="text-brand-soft" />
            <p className="text-sm font-semibold text-ink">Founding member</p>
          </div>
            <p className="text-xs text-ink-muted">First 500 · annual locked at ₹1,999 for life</p>
          </div>
          <Badge tone="brand">312 left</Badge>
        </div>
      </Card>

      {/* feature list */}
      <Card className="mt-4">
        <ul className="space-y-2 text-sm">
          {[
            'True net P&L on every position (CNC & MTF)',
            'MTF interest tracker + rising breakeven',
            'AI Weekly Digest & Post-Mortems',
            'Full analytics — strategy, idea-source, discipline',
            'Unlimited history + 2nd broker',
            'CSV & contract-note reconciliation',
          ].map((f) => (
            <li key={f} className="flex items-start gap-2.5">
              <Check size={14} className="text-pos mt-0.5 shrink-0" strokeWidth={2.5} />
              <span className="text-ink-soft">{f}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Button full className="mt-5" onClick={() => setCheckout(true)}>
        Upgrade — {plan === 'annual' ? '₹2,999/yr' : '₹399/mo'}
      </Button>
      <p className="text-center text-[11px] text-ink-muted mt-3">
        GST-inclusive · UPI Autopay, cards & net-banking via Razorpay · journaling stays free forever
      </p>

      {/* Razorpay-mock checkout */}
      <Sheet open={checkout} onClose={() => setCheckout(false)} title="Secure checkout">
        <div className="flex items-center justify-between rounded-xl bg-canvas-raised p-3 mb-4">
          <span className="text-sm">Prism Pro · {plan}</span>
          <span className="tabular font-bold">{plan === 'annual' ? '₹2,999' : '₹399'}</span>
        </div>
        <div className="space-y-2">
          {['UPI Autopay (recommended)', 'Card', 'Net-banking'].map((m, i) => (
            <button
              key={m}
              className={cx(
                'w-full flex items-center justify-between rounded-xl border p-3 text-sm',
                i === 0 ? 'border-brand bg-brand/10' : 'border-line'
              )}
            >
              <span>{m}</span>
              <span className="text-ink-muted">{i === 0 ? '●' : '○'}</span>
            </button>
          ))}
        </div>
        <Button full className="mt-4" onClick={pay} disabled={paying}>
          {paying ? 'Processing…' : `Pay ${plan === 'annual' ? '₹2,999' : '₹399'}`}
        </Button>
        <p className="text-center text-[11px] text-ink-muted mt-2">Razorpay demo — no real charge.</p>
      </Sheet>
    </div>
  );
}

function PlanCard({
  active,
  onClick,
  title,
  price,
  per,
  sub,
  flag,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  price: string;
  per: string;
  sub: string;
  flag?: string;
}) {
  return (
    <Card onClick={onClick} className={cx('relative', active ? 'border-brand ring-1 ring-brand/30' : '')}>
      {flag && (
        <span className="absolute -top-2 right-3 text-[10px] font-bold bg-brand text-white px-2 py-0.5 rounded-full">
          {flag}
        </span>
      )}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-ink-muted">{sub}</p>
        </div>
        <div className="text-right">
          <p className="tabular text-xl font-bold">{price}<span className="text-xs text-ink-muted font-normal">{per}</span></p>
        </div>
      </div>
    </Card>
  );
}
