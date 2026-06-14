/**
 * J1 — Onboarding (PRD §7 J1). Target: <4 minutes to "aha".
 * welcome → profile → connect → syncing → aha → retro → app.
 * Login/signup intentionally omitted (per prototype scope).
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/state/store';
import { ProgressDots } from '@/components/ui';
import { WelcomeStep } from './WelcomeStep';
import { ProfileStep } from './ProfileStep';
import { ConnectStep } from './ConnectStep';
import { SyncingStep } from './SyncingStep';
import { AhaStep } from './AhaStep';
import { RetroStep } from './RetroStep';

const STAGE_INDEX: Record<string, number> = {
  welcome: 0,
  profile: 1,
  connect: 2,
  syncing: 3,
  aha: 4,
  retro: 5,
};

export function Onboarding() {
  const { onboardingStage, onboardingComplete } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (onboardingComplete) navigate('/app', { replace: true });
  }, [onboardingComplete, navigate]);

  const showDots = onboardingStage !== 'welcome' && onboardingStage !== 'syncing';

  return (
    <div className="app-frame min-h-screen flex flex-col">
      {showDots && (
        <div className="pt-6 pb-2 px-6">
          <ProgressDots total={6} current={STAGE_INDEX[onboardingStage] ?? 0} />
        </div>
      )}
      <div className="flex-1 flex flex-col">
        {onboardingStage === 'welcome' && <WelcomeStep />}
        {onboardingStage === 'profile' && <ProfileStep />}
        {onboardingStage === 'connect' && <ConnectStep />}
        {onboardingStage === 'syncing' && <SyncingStep />}
        {onboardingStage === 'aha' && <AhaStep />}
        {onboardingStage === 'retro' && <RetroStep />}
      </div>
    </div>
  );
}
