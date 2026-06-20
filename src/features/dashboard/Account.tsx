/**
 * Account / You — broker connection health + re-login (PRD §F1.2/F1.4),
 * subscription state, data export (free forever, DPDP), and settings.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Lock, Download, RefreshCw, ExternalLink, Bell, FileText, Trash2, type LucideIcon } from 'lucide-react';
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
      <h1 className="text-xl font-bold mt-1 text-ink">Account</h1>

      {/* Subscription */}
      <Card className="mt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-ink-muted font-semibold mb-1">Plan</p>
            <p className="text-lg font-bold text-ink capitalize">
              {subscription.tier === 'pro' ? `Pro · ${subscription.plan ?? 'monthly'}` : subscription.tier}
            </p>
          </div>
          {subscription.tier === 'trial' && (
            <Badge tone="brand">Day {subscription.trialDay}/{subscription.trialLengthDays}</Badge>
          )}
        </div>

        {subscription.tier === 'trial' && (
          <>
            <div className="mt-3 h-1.5 rounded-full bg-canvas-elevated overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all"
                style={{ width: `${(subscription.trialDay / subscription.trialLengthDays) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-ink-muted mt-2">
              {subscription.trialLengthDays - subscription.trialDay} days remaining in your trial
            </p>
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
          <div className="flex items-center gap-1.5 mt-2 text-xs text-pos font-medium">
            <CheckCircle2 size={13} strokeWidth={2.5} />
            All features unlocked
          </div>
        )}
      </Card>

      {/* Broker connections */}
      <SectionTitle>Broker connections</SectionTitle>
      <div className="space-y-2">
        {brokers.map((b) => {
          const stale = b.connectionHealth === 'relogin_needed' || b.connectionHealth === 'stale';
          return (
            <Card key={b.id}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-semibold text-ink capitalize">{b.label}</p>
                  <p className="text-xs text-ink-muted">{b.clientId}</p>
                </div>
                <div className={cx('flex items-center gap-1.5 text-xs font-semibold', stale ? 'text-warn' : 'text-pos')}>
                  {stale ? <AlertCircle size={13} strokeWidth={2.5} /> : <CheckCircle2 size={13} strokeWidth={2.5} />}
                  {stale ? 'Re-login needed' : 'Connected'}
                </div>
              </div>
              <p className="text-[11px] text-ink-muted">
                {b.lastSyncedAt ? `Last synced ${relativeDay(b.lastSyncedAt)}` : 'Never synced'}
                {b.broker === 'dhan' && b.tokenExpiresAt ? ` · token expires ${shortDate(b.tokenExpiresAt)}` : ''}
              </p>
              {b.broker === 'zerodha' && stale && (
                <Button full className="mt-3" onClick={handleRelogin}>
                  <RefreshCw size={14} className="inline mr-1.5 -mt-0.5" />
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
            className="w-full rounded-xl border border-dashed border-line py-3.5 text-sm text-ink-muted hover:border-brand/30 transition-colors focus-ring"
          >
            <Lock size={13} className="inline mr-1.5 -mt-0.5 text-brand-soft" />
            Second broker —{' '}
            <span className="text-brand-soft font-semibold">unlock with Pro</span>
          </button>
        )}
      </div>

      {/* Notifications */}
      <SectionTitle>Notifications</SectionTitle>
      <Card className="divide-y divide-line">
        <Toggle Icon={Bell} label="Pending journal reminders" sub="The product's spine — default on" defaultOn />
        <Toggle Icon={Bell} label="Weekly digest (Sun 6 PM)" defaultOn />
        <Toggle Icon={Bell} label="MTF interest milestones" defaultOn />
        <Toggle Icon={Bell} label="Stale connection nudge" defaultOn />
      </Card>

      {/* Your data */}
      <SectionTitle>Your data</SectionTitle>
      <Card>
        <p className="text-sm text-ink-soft">Your data is yours — export everything, free, forever.</p>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <Button variant="secondary" size="sm">
            <Download size={13} className="inline mr-1.5 -mt-0.5" />
            Export CSV
          </Button>
          <Button variant="secondary" size="sm">
            <Download size={13} className="inline mr-1.5 -mt-0.5" />
            Export JSON
          </Button>
        </div>
      </Card>

      {/* Links */}
      <div className="mt-5 space-y-0.5">
        <MenuRow
          icon={<FileText size={15} className="text-ink-muted" />}
          label="Charges methodology"
          onClick={() => navigate('/methodology')}
          chevron
        />
        <MenuRow
          icon={<ExternalLink size={15} className="text-ink-muted" />}
          label="Terms & Privacy"
          chevron
        />
        <MenuRow
          icon={<Trash2 size={15} className="text-neg" />}
          label="Reset prototype"
          labelClass="text-neg"
          onClick={reset}
        />
      </div>

      <p className="text-center text-[11px] text-ink-subtle mt-6 leading-relaxed">
        Prism reflects your own data. It does not provide investment advice.
        <br />India region · DPDP compliant.
      </p>
    </div>
  );
}

function Toggle({
  Icon,
  label,
  sub,
  defaultOn,
}: {
  Icon: LucideIcon;
  label: string;
  sub?: string;
  defaultOn?: boolean;
}) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <div className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-start gap-3">
        <Icon size={15} strokeWidth={1.75} className="text-ink-muted mt-0.5 shrink-0" />
        <div>
          <p className="text-sm text-ink-soft">{label}</p>
          {sub && <p className="text-[11px] text-ink-muted mt-0.5">{sub}</p>}
        </div>
      </div>
      <button
        onClick={() => setOn((o) => !o)}
        role="switch"
        aria-checked={on}
        className={cx(
          'h-6 w-11 rounded-full transition-all duration-200 relative ml-3 shrink-0 focus-ring',
          on ? 'bg-brand' : 'bg-canvas-elevated border border-line'
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-200',
            on ? 'left-[22px]' : 'left-0.5'
          )}
        />
      </button>
    </div>
  );
}

function MenuRow({
  icon,
  label,
  labelClass,
  onClick,
  chevron,
}: {
  icon: React.ReactNode;
  label: string;
  labelClass?: string;
  onClick?: () => void;
  chevron?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'w-full flex items-center gap-3 px-1 py-3.5 text-sm transition-colors focus-ring rounded-lg',
        onClick ? 'hover:text-ink active:scale-[0.98]' : 'cursor-default'
      )}
    >
      {icon}
      <span className={cx('flex-1 text-left', labelClass ?? 'text-ink-muted')}>{label}</span>
      {chevron && <span className="text-ink-subtle text-xs">→</span>}
    </button>
  );
}
