/**
 * The aha moment (PRD J1.4) — must land in the first session.
 * Picks the user's worst hidden-cost MTF position and shows the True Cost Card
 * with framing copy. Falls back to a CNC position if no MTF exists.
 */
import { useStore } from '@/state/store';
import { Button } from '@/components/ui';
import { TrueCostCard } from '@/components/TrueCostCard';
import { computeCharges, computeTruePnl } from '@/lib/charges';
import { inr } from '@/lib/format';

export function AhaStep() {
  const { openPositions, setOnboardingStage } = useStore();

  const ranked = [...openPositions]
    .map((p) => {
      const b = computeCharges(p);
      const t = computeTruePnl(p, b);
      return { p, gap: t.gross - t.truePnl, b, t };
    })
    .sort((a, b) => b.gap - a.gap);

  const pick = ranked.find((r) => r.p.product === 'MTF') ?? ranked[0];

  if (!pick) {
    return (
      <div className="flex-1 flex flex-col justify-center px-6">
        <Button full onClick={() => setOnboardingStage('retro')}>Continue</Button>
      </div>
    );
  }

  const { p, t, b } = pick;

  return (
    <div className="flex-1 flex flex-col px-6 pt-4 pb-8">
      <div className="mb-5">
        <p className="text-brand-soft text-xs font-semibold uppercase tracking-widest mb-2">
          The number your broker hides
        </p>
        <h1 className="text-2xl font-bold leading-snug text-ink">
          Your {p.symbol} looks {t.gross >= 0 ? 'green' : 'red'}.
          <br />
          Here's what it actually is.
        </h1>
      </div>

      <TrueCostCard position={p} emphatic />

      <div className="mt-5 rounded-2xl bg-canvas-elevated border border-line p-4 text-sm leading-relaxed text-ink-soft">
        On paper you're up{' '}
        <strong className="text-pos">{inr(t.gross, { sign: true })}</strong>.{' '}
        {b.interestAccrued ? (
          <>
            But <strong className="text-neg">{inr(b.interestAccrued)}</strong> of MTF interest has quietly accrued
            (<span className="tabular">₹{b.interestPerDay}/day</span>), plus charges —
          </>
        ) : (
          <>But after all-in charges —</>
        )}{' '}
        your <strong className="text-ink">true P&L is {inr(t.truePnl, { sign: true })}</strong>.
        {t.breakevenDrift ? (
          <> Your breakeven is <strong>{inr(t.breakeven, { decimals: 1 })}</strong> and rising{' '}
            <strong className="text-warn">{inr(t.breakevenDrift, { decimals: 2 })}/day</strong>.</>
        ) : null}
        <p className="text-ink-muted mt-2 text-xs">No broker in India shows you this per scrip. Prism does, every day.</p>
      </div>

      <div className="flex-1" />
      <Button full className="mt-6" onClick={() => setOnboardingStage('retro')}>
        This is why I'm here →
      </Button>
    </div>
  );
}
