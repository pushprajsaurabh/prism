/**
 * Dashboard (PRD J2.4) — the return-visit landing.
 * Redirects to the Journal Gate when journals are pending. Shows true portfolio
 * P&L, discipline, a coach highlight, the NEEDS_REVIEW inbox, open positions and
 * recent closed trades. Charges/analytics gate on tier (free → blurred teasers).
 */
import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TrendingUp, BookOpen, Sparkles, Lock, BookMarked, AlertTriangle } from 'lucide-react';
import { useStore } from '@/state/store';
import { entitlements } from '@/lib/entitlements';
import { portfolioSummary, disciplineFromHistory } from '@/lib/analytics';
import { inr, pnlColor, shortDate } from '@/lib/format';
import { Badge, Button, Card, SectionTitle, cx } from '@/components/ui';
import { useAddTrade } from '@/features/trades/AddTradeContext';
import { ThesisNudge } from '@/features/trades/ThesisNudge';
import { PositionRow } from './PositionRow';
import { ClosedTradeRow } from './ClosedTradeRow';

export function Dashboard() {
  const navigate = useNavigate();
  const { pendingGateEvents, openPositions, closedPositions, needsReview, subscription, profile, hasBroker } =
    useStore();
  const { open: openAddTrade } = useAddTrade();
  const ent = entitlements(subscription.tier);

  useEffect(() => {
    if (pendingGateEvents.length > 0) navigate('/journal', { replace: true });
  }, [pendingGateEvents.length, navigate]);

  if (openPositions.length === 0 && closedPositions.length === 0) {
    return (
      <EmptyHome
        name={profile.name}
        hasBroker={hasBroker}
        onAdd={() => openAddTrade({ mode: 'buy' })}
        onConnect={() => navigate('/connect')}
      />
    );
  }

  const summary = portfolioSummary(openPositions);
  const discipline = disciplineFromHistory(closedPositions);
  const recentClosed = [...closedPositions]
    .sort((a, b) => (b.closedAt ?? '').localeCompare(a.closedAt ?? ''))
    .slice(0, 4);

  return (
    <div className="pb-6">
      {/* Greeting */}
      <div className="flex items-baseline justify-between mt-1 mb-4">
        <h1 className="text-xl font-bold text-ink">
          {profile.name ? `Hey, ${profile.name}` : 'Portfolio'}
        </h1>
        <span className="text-[11px] text-ink-muted">
          {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
        </span>
      </div>

      {/* Thesis nudge (non-blocking) */}
      <ThesisNudge />

      {/* Portfolio P&L hero */}
      <div className="relative rounded-2xl bg-canvas-card border border-line overflow-hidden shadow-card">
        {/* Subtle brand gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand/5 via-transparent to-transparent pointer-events-none" />

        <div className="relative p-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted mb-2">
            {ent.charges ? 'True unrealized P&L' : 'Unrealized P&L'}
          </p>

          {ent.charges ? (
            <p className={cx('tabular text-4xl font-bold tracking-tight', pnlColor(summary.trueUnrealized))}>
              {inr(summary.trueUnrealized, { sign: true })}
            </p>
          ) : (
            <div className="flex items-end gap-3">
              <p className={cx('tabular text-4xl font-bold', pnlColor(summary.grossUnrealized))}>
                {inr(summary.grossUnrealized, { sign: true })}
              </p>
              <button
                onClick={() => navigate('/upgrade')}
                className="mb-1.5 flex items-center gap-1 text-xs text-brand-soft font-semibold hover:text-brand transition-colors"
              >
                <Lock size={11} />
                True P&L: <span className="blurred">+₹4,021</span>
              </button>
            </div>
          )}

          {ent.charges && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              <MiniStat
                label="Gross"
                value={inr(summary.grossUnrealized, { sign: true })}
                cls={pnlColor(summary.grossUnrealized)}
              />
              <MiniStat label="Charges" value={inr(-summary.chargesOpen)} cls="text-neg" />
              <MiniStat label="MTF /day" value={`₹${summary.mtfInterestPerDay}`} cls="text-warn" />
            </div>
          )}

          {!ent.charges && (
            <p className="text-xs text-ink-muted mt-2">
              Gross for last 30 days. Unlock true P&L + charges with Pro.
            </p>
          )}
        </div>
      </div>

      {/* Discipline + Coach cards */}
      <div className="grid grid-cols-2 gap-3 mt-3">
        <Card onClick={() => navigate('/app/coach')} className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-widest text-ink-muted font-semibold">Discipline</p>
            <TrendingUp size={14} className="text-ink-subtle" />
          </div>
          {ent.analytics ? (
            <>
              <p className="tabular text-3xl font-bold text-ink mt-1">
                {discipline.calibrating ? '—' : discipline.total}
              </p>
              <p className="text-[11px] text-pos font-medium">
                {discipline.calibrating ? 'Calibrating' : `+${discipline.delta} this week`}
              </p>
            </>
          ) : (
            <>
              <p className="tabular text-3xl font-bold text-ink mt-1 blurred">74</p>
              <div className="flex items-center gap-1 text-[11px] text-brand-soft font-medium">
                <Lock size={10} />
                Unlock
              </div>
            </>
          )}
        </Card>

        <Card onClick={() => navigate('/app/coach')} className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-widest text-ink-muted font-semibold">Coach</p>
            <Sparkles size={14} className="text-brand-soft" />
          </div>
          <p className="text-sm font-semibold text-ink mt-1 leading-snug">Weekly digest ready</p>
          <p className="text-[11px] text-brand-soft font-medium">Read now →</p>
        </Card>
      </div>

      {/* NEEDS_REVIEW inbox */}
      {needsReview.length > 0 && (
        <button
          onClick={() => navigate('/app/trades')}
          className="mt-3 w-full text-left"
        >
          <Card accent="warn" className="flex items-start gap-3">
            <AlertTriangle size={16} className="text-warn mt-0.5 shrink-0" />
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <Badge tone="warn">Needs review</Badge>
              </div>
              <p className="text-sm text-ink-soft leading-snug">
                {needsReview.length} ambiguous change on <strong>{needsReview[0].symbol}</strong> — import to resolve.
              </p>
            </div>
          </Card>
        </button>
      )}

      {/* Open positions */}
      <SectionTitle action={<Link to="/app/trades" className="text-[11px] text-brand-soft font-semibold">All trades →</Link>}>
        Open positions
      </SectionTitle>
      <div className="space-y-2">
        {openPositions.map((p) => (
          <PositionRow key={p.id} position={p} locked={!ent.charges} />
        ))}
      </div>

      {/* Recently closed */}
      {recentClosed.length > 0 && (
        <>
          <SectionTitle>Recently closed</SectionTitle>
          <div className="space-y-2">
            {recentClosed.map((p) => (
              <ClosedTradeRow key={p.id} position={p} locked={!ent.charges} />
            ))}
          </div>
        </>
      )}

      <p className="text-center text-[11px] text-ink-subtle mt-8 pb-2">
        {recentClosed.length ? `Last closed ${shortDate(recentClosed[0].closedAt!)} · ` : ''}
        Figures estimated unless reconciled
      </p>
    </div>
  );
}

function EmptyHome({
  name,
  hasBroker,
  onAdd,
  onConnect,
}: {
  name: string;
  hasBroker: boolean;
  onAdd: () => void;
  onConnect: () => void;
}) {
  return (
    <div className="pb-6">
      <h1 className="text-xl font-bold mt-1 mb-1">
        {name ? `Hey, ${name}` : 'Welcome'}
      </h1>
      <p className="text-ink-muted text-sm">Log your first trade — that's where the truth begins.</p>

      <Card className="mt-5 text-center">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-brand/10 border border-brand/20 grid place-items-center text-brand mb-3">
          <BookOpen size={26} strokeWidth={1.5} />
        </div>
        <p className="font-semibold text-ink">No trades yet</p>
        <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
          Add a buy and Prism reveals its true cost — every charge, MTF interest, and a rising breakeven your broker never shows.
        </p>
        <Button full className="mt-4" onClick={onAdd}>
          Log my first trade
        </Button>
      </Card>

      <div className="mt-4 space-y-2">
        <OnboardingTip
          icon={<BookMarked size={18} strokeWidth={1.75} className="text-brand-soft" />}
          title="Journal the why"
          body="Each trade asks for a quick thesis — that's what powers your coaching."
        />
        <OnboardingTip
          icon={<TrendingUp size={18} strokeWidth={1.75} className="text-pos" />}
          title="See true P&L"
          body="Net of brokerage, STT, GST and MTF interest — not the broker's gross number."
        />
        <OnboardingTip
          icon={<Sparkles size={18} strokeWidth={1.75} className="text-brand-soft" />}
          title="Get coached"
          body="Once you've logged a few trades, Coach finds patterns behind your wins and losses."
        />
      </div>

      {!hasBroker && (
        <button
          onClick={onConnect}
          className="mt-4 w-full rounded-xl border border-dashed border-line py-3.5 text-sm text-ink-muted hover:border-brand/30 transition-colors"
        >
          Rather not type it all?{' '}
          <span className="text-brand-soft font-semibold">Connect a broker →</span>
        </button>
      )}
    </div>
  );
}

function OnboardingTip({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <Card className="flex gap-3 items-start">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="font-semibold text-sm text-ink">{title}</p>
        <p className="text-xs text-ink-muted mt-0.5">{body}</p>
      </div>
    </Card>
  );
}

function MiniStat({ label, value, cls }: { label: string; value: string; cls?: string }) {
  return (
    <div className="rounded-xl bg-canvas/50 border border-line/50 py-2.5 px-2 text-center">
      <p className="text-[10px] uppercase tracking-wider text-ink-muted font-medium">{label}</p>
      <p className={cx('tabular text-xs font-bold mt-0.5', cls)}>{value}</p>
    </div>
  );
}
