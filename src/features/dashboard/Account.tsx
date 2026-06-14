/**
 * Account / You — broker connection health + re-login (PRD §F1.2/F1.4),
 * subscription state, data export (free forever, DPDP), and settings.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/state/store';
import { entitlements } from '@/lib/entitlements';
import { relativeDay, shortDate } from '@/lib/format';
import { Badge, Button, Card, SectionTitle, cx } from '@/components/ui';

export function Account() {
  const navigate = useNavigate();
  const { brokers, subscription, relogin, connect, reset } = useStore();
  const ent = entitlements(subscription.tier);
  const [reloggingIn, setReloggingIn] = useState(false);

  async function handleRelogin() {
    setReloggingIn(true);
    await relogin();
    setReloggingIn(false);
  }

  const canAddBroker = brokers.length < ent.maxBrokers;
  const hasDhan = brokers.some((b) => b.broker === 'dhan');

  return (
    <div className="pb-6">
      <h1 className="text-2xl font-bold mt-3">You</h1>

      {/* subscription */}
      <Card className="mt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-muted uppercase tracking-wide">Plan</p>
            <p className="text-lg font-bold capitalize">
              {subscription.tier === 'pro' ? `Pro · ${subscription.plan ?? 'monthly'}` : subscription.tier}
            </p>
          </div>
          {subscription.tier === 'trial' && (
            <Badge tone="brand">Day {subscription.trialDay}/{subscription.trialLengthDays}</Badge>
          )}
        </div>
        {subscription.tier === 'trial' && (
          <>
            <div className="mt-3 h-1.5 rounded-full bg-canvas-raised overflow-hidden">
              <div
                className="h-full bg-brand"
                style={{ width: `${(subscription.trialDay / subscription.trialLengthDays) * 100}%` }}
              />
            </div>
            <Button full className="mt-4" onClick={() => navigate('/upgrade')}>
              See Pro plans
            </Button>
          </>
        )}
        {subscription.tier === 'free' && (
          <Button full className="mt-4" onClick={() => navigate('/upgrade')}>
            Upgrade to Pro
          </Button>
        )}
        {subscription.tier === 'pro' && (
          <p className="text-xs text-pos mt-2">✓ All features unlocked</p>
        )}
      </Card>

      {/* broker connections */}
      <SectionTitle>Broker connections</SectionTitle>
      <div className="space-y-2">
        {brokers.map((b) => {
          const stale = b.connectionHealth === 'relogin_needed' || b.connectionHealth === 'stale';
          return (
            <Card key={b.id}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold capitalize">{b.label}</p>
                  <p className="text-xs text-ink-muted">{b.clientId}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={cx('h-2 w-2 rounded-full', stale ? 'bg-warn' : 'bg-pos')} />
                  <span className={cx('text-xs font-semibold', stale ? 'text-warn' : 'text-pos')}>
                    {stale ? 'Re-login needed' : 'Connected'}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-ink-muted mt-2">
                {b.lastSyncedAt ? `Last synced ${relativeDay(b.lastSyncedAt)}` : 'Never synced'}
                {b.broker === 'dhan' && b.tokenExpiresAt ? ` · token expires ${shortDate(b.tokenExpiresAt)}` : ''}
              </p>
              {b.broker === 'zerodha' && stale && (
                <Button full className="mt-3" onClick={handleRelogin}>
                  {reloggingIn ? 'Opening Kite login…' : 'Sync Zerodha (1-tap re-login)'}
                </Button>
              )}
            </Card>
          );
        })}

        {canAddBroker ? (
          !hasDhan && (
            <Button full variant="secondary" onClick={() => connect('dhan')}>
              + Connect Dhan
            </Button>
          )
        ) : (
          <button
            onClick={() => navigate('/upgrade')}
            className="w-full rounded-xl border border-dashed border-line py-3 text-sm text-ink-muted"
          >
            🔒 Second broker — <span className="text-brand-soft">unlock with Pro</span>
          </button>
        )}
      </div>

      {/* settings */}
      <SectionTitle>Notifications</SectionTitle>
      <Card className="divide-y divide-line">
        <Toggle label="Pending journal reminders" sub="The product's spine — default on" defaultOn />
        <Toggle label="Weekly digest (Sun 6 PM)" defaultOn />
        <Toggle label="MTF interest milestones" defaultOn />
        <Toggle label="Stale connection nudge" defaultOn />
      </Card>

      <SectionTitle>Your data</SectionTitle>
      <Card>
        <p className="text-sm">Your data is yours — export everything, free, forever.</p>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <Button variant="secondary">Export CSV</Button>
          <Button variant="secondary">Export JSON</Button>
        </div>
      </Card>

      <div className="mt-6 space-y-2">
        <button onClick={() => navigate('/methodology')} className="w-full text-left text-sm text-ink-muted py-2">
          Charges methodology →
        </button>
        <button onClick={reset} className="w-full text-left text-sm text-neg py-2">
          Reset prototype (re-run onboarding)
        </button>
      </div>

      <p className="text-center text-[11px] text-ink-muted mt-6">
        Prism reflects your own data. It does not provide investment advice. India region · DPDP compliant.
      </p>
    </div>
  );
}

function Toggle({ label, sub, defaultOn }: { label: string; sub?: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
      <div>
        <p className="text-sm">{label}</p>
        {sub && <p className="text-[11px] text-ink-muted">{sub}</p>}
      </div>
      <button
        onClick={() => setOn((o) => !o)}
        className={cx('h-6 w-11 rounded-full transition relative', on ? 'bg-brand' : 'bg-canvas-raised')}
      >
        <span
          className={cx(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all',
            on ? 'left-[22px]' : 'left-0.5'
          )}
        />
      </button>
    </div>
  );
}
