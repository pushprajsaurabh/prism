import { useStore } from '@/state/store';
import { Button, Card, PillGroup, cx } from '@/components/ui';
import type { ExperienceBand } from '@/types';

const EXPERIENCE: { value: ExperienceBand; label: string }[] = [
  { value: '<1y', label: 'Under 1 year' },
  { value: '1-3y', label: '1–3 years' },
  { value: '3-5y', label: '3–5 years' },
  { value: '5y+', label: '5+ years' },
];

export function ProfileStep() {
  const { profile, setExperience, setProfileField, setOnboardingStage } = useStore();

  return (
    <div className="flex-1 flex flex-col px-6 pt-6 pb-8">
      <h1 className="text-2xl font-bold">A few quick things</h1>
      <p className="mt-1 text-ink-muted">So we tune the coaching to where you are.</p>

      <div className="mt-8 flex-1 space-y-7">
        <div>
          <p className="text-sm font-semibold mb-3">How long have you been trading?</p>
          <PillGroup options={EXPERIENCE} value={profile.experience ?? ''} onChange={setExperience} />
        </div>

        <div>
          <p className="text-sm font-semibold mb-1">Which equity products do you use?</p>
          <p className="text-xs text-ink-muted mb-3">
            Prism V1 covers <strong>delivery (CNC)</strong> and <strong>MTF</strong>. Intraday & F&O come later.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <SegmentToggle
              label="Delivery (CNC)"
              desc="Longer holds"
              active={profile.usesCnc}
              onClick={() => setProfileField({ usesCnc: !profile.usesCnc })}
            />
            <SegmentToggle
              label="MTF"
              desc="Leveraged / margin"
              active={profile.usesMtf}
              onClick={() => setProfileField({ usesMtf: !profile.usesMtf })}
            />
          </div>
        </div>
      </div>

      <Button full disabled={!profile.experience} onClick={() => setOnboardingStage('connect')}>
        Continue
      </Button>
    </div>
  );
}

function SegmentToggle({
  label,
  desc,
  active,
  onClick,
}: {
  label: string;
  desc: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Card
      onClick={onClick}
      className={cx('text-center', active ? 'border-brand bg-brand/10' : '')}
    >
      <p className="font-semibold text-sm">{label}</p>
      <p className="text-xs text-ink-muted mt-0.5">{desc}</p>
      <div className={cx('mt-2 mx-auto h-4 w-4 rounded-full border-2', active ? 'bg-brand border-brand' : 'border-line')} />
    </Card>
  );
}
