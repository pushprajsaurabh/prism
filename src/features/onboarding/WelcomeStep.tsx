import { useStore } from '@/state/store';
import { Button } from '@/components/ui';

const POINTS = [
  { icon: '⇄', title: 'Captures every trade', body: 'Read-only sync from Zerodha & Dhan. We never place orders.' },
  { icon: '✎', title: 'Makes you write why', body: 'A 60-second journal on every trade — so patterns become visible.' },
  { icon: '₹', title: 'Shows your true P&L', body: 'Every hidden charge, including MTF interest, attributed per scrip.' },
  { icon: '✦', title: 'Coaches on your history', body: 'Weekly reflection on your own behavior — never tips or targets.' },
];

export function WelcomeStep() {
  const { setOnboardingStage } = useStore();
  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-8">
      <div className="flex items-center gap-2 mb-8">
        <span className="text-brand text-3xl font-bold">◭</span>
        <span className="text-2xl font-bold tracking-tight">Prism</span>
      </div>

      <h1 className="text-3xl font-bold leading-tight">
        Your trades, <span className="text-brand-soft">reflected.</span>
      </h1>
      <p className="mt-3 text-ink-muted leading-relaxed">
        An AI trading coach that captures every equity trade, makes you record <em>why</em> you took it, and
        shows your true P&L after every hidden charge.
      </p>

      <div className="mt-8 space-y-4 flex-1">
        {POINTS.map((p) => (
          <div key={p.title} className="flex gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-canvas-raised border border-line grid place-items-center text-brand-soft">
              {p.icon}
            </div>
            <div>
              <p className="font-semibold text-sm">{p.title}</p>
              <p className="text-sm text-ink-muted">{p.body}</p>
            </div>
          </div>
        ))}
      </div>

      <Button full onClick={() => setOnboardingStage('profile')}>
        Get started
      </Button>
      <p className="mt-3 text-center text-[11px] text-ink-muted">
        Record-keeping & analytics on your own data. Not investment advice.
      </p>
    </div>
  );
}
