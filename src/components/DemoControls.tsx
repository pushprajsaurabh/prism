/**
 * Demo control panel (prototype only — not a product surface).
 * Lets you jump trial day, switch tier, force re-login, simulate a new sync,
 * and reset onboarding so every state in the journeys is reachable on demand.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/state/store';
import { Button, cx } from './ui';

export function DemoControls() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { subscription, setTrialDay, setTier, reset, forceRelogin, sync } = useStore();

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-24 right-4 z-50 h-10 w-10 rounded-full bg-canvas-raised border border-line text-ink-muted text-sm shadow-lg"
        title="Demo controls"
      >
        ⚙
      </button>

      {open && (
        <div className="fixed bottom-36 right-4 z-50 w-64 rounded-2xl bg-canvas-card border border-line p-4 shadow-2xl space-y-3 animate-[fadeIn_.15s]">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted font-semibold">Demo controls</p>

          <div>
            <p className="text-xs text-ink-muted mb-1">Trial day: {subscription.trialDay}</p>
            <input
              type="range"
              min={1}
              max={16}
              value={subscription.trialDay}
              onChange={(e) => setTrialDay(Number(e.target.value))}
              className="w-full accent-brand"
            />
          </div>

          <div>
            <p className="text-xs text-ink-muted mb-1">Tier</p>
            <div className="flex gap-1">
              {(['trial', 'free', 'pro'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTier(t)}
                  className={cx(
                    'flex-1 rounded-lg py-1.5 text-xs font-semibold capitalize border',
                    subscription.tier === t
                      ? 'bg-brand/20 border-brand text-brand-soft'
                      : 'border-line text-ink-muted'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <Button
              variant="secondary"
              className="py-2 text-xs"
              onClick={() => {
                sync();
                navigate('/app');
              }}
            >
              Simulate sync
            </Button>
            <Button
              variant="secondary"
              className="py-2 text-xs"
              onClick={() => {
                forceRelogin();
                navigate('/app/account');
              }}
            >
              Force re-login
            </Button>
          </div>

          <Button
            variant="danger"
            full
            className="py-2 text-xs"
            onClick={() => {
              reset();
              navigate('/');
            }}
          >
            Reset & restart onboarding
          </Button>
        </div>
      )}
    </>
  );
}
