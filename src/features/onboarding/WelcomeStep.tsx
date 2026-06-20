import { ArrowLeftRight, PenLine, IndianRupee, Sparkles } from 'lucide-react';
import { useStore } from '@/state/store';
import { Button } from '@/components/ui';

const POINTS = [
  {
    Icon: ArrowLeftRight,
    title: 'Captures every trade',
    body: 'Read-only sync from Zerodha & Dhan. We never place orders.',
  },
  {
    Icon: PenLine,
    title: 'Makes you write why',
    body: 'A 60-second journal on every trade — so patterns become visible.',
  },
  {
    Icon: IndianRupee,
    title: 'Shows your true P&L',
    body: 'Every hidden charge, including MTF interest, attributed per scrip.',
  },
  {
    Icon: Sparkles,
    title: 'Coaches on your history',
    body: 'Weekly reflection on your own behavior — never tips or targets.',
  },
];

export function WelcomeStep() {
  const { setOnboardingStage } = useStore();
  return (
    <div className="flex-1 flex flex-col px-6 pt-12 pb-8">
      {/* Logo mark */}
      <div className="flex items-center gap-2.5 mb-10">
        <svg width="28" height="28" viewBox="0 0 22 22" fill="none" aria-hidden>
          <polygon points="11,2 20,18 2,18" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinejoin="round" />
          <line x1="11" y1="2" x2="11" y2="18" stroke="#818cf8" strokeWidth="1.5" opacity="0.6" />
          <line x1="11" y1="18" x2="6" y2="10" stroke="#818cf8" strokeWidth="1" opacity="0.4" />
        </svg>
        <span className="text-xl font-bold tracking-tight text-ink">Prism</span>
      </div>

      <h1 className="text-3xl font-bold leading-tight text-ink">
        Your trades,{' '}
        <span className="text-brand-soft">reflected.</span>
      </h1>
      <p className="mt-3 text-ink-muted text-[15px] leading-relaxed">
        An AI trading journal that captures every equity trade, makes you record{' '}
        <em>why</em> you took it, and shows your true P&L after every hidden charge.
      </p>

      <div className="mt-8 space-y-5 flex-1">
        {POINTS.map(({ Icon, title, body }) => (
          <div key={title} className="flex gap-4">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-canvas-elevated border border-line grid place-items-center text-brand-soft">
              <Icon size={18} strokeWidth={1.75} />
            </div>
            <div className="pt-0.5">
              <p className="font-semibold text-sm text-ink">{title}</p>
              <p className="text-sm text-ink-muted mt-0.5">{body}</p>
            </div>
          </div>
        ))}
      </div>

      <Button full onClick={() => setOnboardingStage('profile')} className="mt-8">
        Get started
      </Button>
      <p className="mt-3 text-center text-[11px] text-ink-muted">
        Record-keeping &amp; analytics on your own data. Not investment advice.
      </p>
    </div>
  );
}
