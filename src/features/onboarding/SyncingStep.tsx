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
        <div className="absolute inset-0 grid place-items-center">
          <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden>
            <polygon points="11,2 20,18 2,18" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinejoin="round" />
            <line x1="11" y1="2" x2="11" y2="18" stroke="#818cf8" strokeWidth="1.5" opacity="0.7" />
          </svg>
        </div>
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
                {done ? (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                ) : '•'}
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
