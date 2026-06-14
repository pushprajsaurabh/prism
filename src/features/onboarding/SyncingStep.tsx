import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/state/store';
import { cx } from '@/components/ui';
import { ArmedState } from './ArmedState';

const STEPS = [
  'Authenticating read-only access…',
  'Fetching holdings & positions…',
  'Splitting CNC vs MTF quantities…',
  'Deriving trade events from fills…',
  'Computing scrip-level charges…',
];

export function SyncingStep() {
  const { brokers, firstSync, setOnboardingStage } = useStore();
  const [step, setStep] = useState(0);
  const noBroker = brokers.length === 0;
  const started = useRef(false);

  useEffect(() => {
    if (noBroker || started.current) return;
    started.current = true;

    const timers = STEPS.map((_, i) => setTimeout(() => setStep(i + 1), 350 + i * 420));
    firstSync().then(() => {
      setTimeout(() => setOnboardingStage('aha'), 350 + STEPS.length * 420 + 300);
    });
    return () => timers.forEach(clearTimeout);
  }, [noBroker, firstSync, setOnboardingStage]);

  if (noBroker) return <ArmedState />;

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8">
      <div className="relative h-16 w-16 mb-8">
        <div className="absolute inset-0 rounded-full border-2 border-line" />
        <div className="absolute inset-0 rounded-full border-2 border-brand border-t-transparent animate-spin" />
        <div className="absolute inset-0 grid place-items-center text-brand text-xl">◭</div>
      </div>
      <h2 className="text-lg font-bold mb-6">Reading your account…</h2>

      <div className="w-full max-w-xs space-y-3">
        {STEPS.map((label, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <div key={label} className={cx('flex items-center gap-3 transition', i > step && 'opacity-30')}>
              <span
                className={cx(
                  'h-5 w-5 shrink-0 rounded-full grid place-items-center text-[11px]',
                  done ? 'bg-pos text-canvas' : active ? 'bg-brand/30 text-brand-soft animate-pulse' : 'bg-canvas-raised text-ink-muted'
                )}
              >
                {done ? '✓' : '•'}
              </span>
              <span className={cx('text-sm', done ? 'text-ink-soft' : 'text-ink-muted')}>{label}</span>
            </div>
          );
        })}
      </div>

      {step >= STEPS.length && (
        <p className="mt-8 text-sm text-brand-soft font-semibold animate-[fadeIn_.4s]">
          Found 5 open positions & 6 closed trades →
        </p>
      )}
    </div>
  );
}
