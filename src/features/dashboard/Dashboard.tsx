/**
 * Dashboard (PRD J2.4) — the return-visit landing.
 * Redirects to the Journal Gate when journals are pending. Shows true portfolio
 * P&L, discipline, a coach highlight, the NEEDS_REVIEW inbox, open positions and
 * recent closed trades. Charges/analytics gate on tier (free → blurred teasers).
 */
import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '@/state/store';
import { entitlements } from '@/lib/entitlements';
import { portfolioSummary, disciplineFromHistory } from '@/lib/analytics';
import { inr, pnlColor, shortDate } from '@/lib/format';
import { Badge, Card, SectionTitle, cx } from '@/components/ui';
import { PositionRow } from './PositionRow';
import { ClosedTradeRow } from './ClosedTradeRow';

export function Dashboard() {
  const navigate = useNavigate();
  const { pendingGateEvents, openPositions, closedPositions, needsReview, subscription, profile } = useStore();
  const ent = entitlements(subscription.tier);

  // Journal Gate blocks the dashboard.
  useEffect(() => {
    if (pendingGateEvents.length > 0) navigate('/journal', { replace: true });
  }, [pendingGateEvents.length, navigate]);

  const summary = portfolioSummary(openPositions);
  const discipline = disciplineFromHistory(closedPositions);
  const recentClosed = [...closedPositions]
    .sort((a, b) => (b.closedAt ?? '').localeCompare(a.closedAt ?? ''))
    .slice(0, 4);

  return (
    <div className="pb-4">
      <h1 className="text-2xl font-bold mt-3">Hi {profile.name || 'there'} 👋</h1>

      {/* portfolio truth header */}
      <Card className="mt-4 bg-gradient-to-br from-canvas-card to-canvas-raised">
        <p className="text-xs uppercase tracking-wider text-ink-muted">
          {ent.charges ? 'True unrealized P&L' : 'Unrealized P&L (gross)'}
        </p>
        {ent.charges ? (
          <p className={cx('tabular text-3xl font-bold mt-1', pnlColor(summary.trueUnrealized))}>
            {inr(summary.trueUnrealized, { sign: true })}
          </p>
        ) : (
          <div className="flex items-end gap-3 mt-1">
            <p className={cx('tabular text-3xl font-bold', pnlColor(summary.grossUnrealized))}>
              {inr(summary.grossUnrealized, { sign: true })}
            </p>
            <button onClick={() => navigate('/upgrade')} className="mb-1 text-xs text-brand-soft font-semibold">
              True P&L: <span className="blurred">+₹4,021</span> 🔒
            </button>
          </div>
        )}

        {ent.charges ? (
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Mini label="Gross" value={inr(summary.grossUnrealized, { sign: true })} cls={pnlColor(summary.grossUnrealized)} />
            <Mini label="Charges" value={inr(-summary.chargesOpen)} cls="text-neg" />
            <Mini label="MTF int/day" value={`₹${summary.mtfInterestPerDay}`} cls="text-warn" />
          </div>
        ) : (
          <p className="text-xs text-ink-muted mt-2">
            Free plan shows gross P&L for the last 30 days. Unlock charges & true P&L with Pro.
          </p>
        )}
      </Card>

      {/* discipline + coach row */}
      <div className="grid grid-cols-2 gap-3 mt-3">
        <Card onClick={() => navigate('/app/coach')}>
          <p className="text-xs text-ink-muted">Discipline</p>
          {ent.analytics ? (
            <>
              <p className="tabular text-2xl font-bold mt-1">
                {discipline.calibrating ? '—' : discipline.total}
              </p>
              <p className="text-[11px] text-pos">{discipline.calibrating ? 'calibrating' : `+${discipline.delta} this week`}</p>
            </>
          ) : (
            <>
              <p className="tabular text-2xl font-bold mt-1 blurred">74</p>
              <p className="text-[11px] text-brand-soft">Unlock 🔒</p>
            </>
          )}
        </Card>
        <Card onClick={() => navigate('/app/coach')}>
          <p className="text-xs text-ink-muted">Coach</p>
          <p className="text-sm font-semibold mt-1 leading-tight">Your weekly digest is ready ✦</p>
          <p className="text-[11px] text-brand-soft mt-1">Read →</p>
        </Card>
      </div>

      {/* NEEDS_REVIEW inbox */}
      {needsReview.length > 0 && (
        <Card className="mt-3 border-warn/40 bg-warn/5" onClick={() => navigate('/app/trades')}>
          <div className="flex items-center gap-2">
            <Badge tone="warn">Needs review</Badge>
            <p className="text-sm">
              {needsReview.length} ambiguous change on <strong>{needsReview[0].symbol}</strong> — import to fix exactly.
            </p>
          </div>
        </Card>
      )}

      {/* open positions */}
      <SectionTitle action={<Link to="/app/trades" className="text-xs text-brand-soft">All →</Link>}>
        Open positions
      </SectionTitle>
      <div className="space-y-2">
        {openPositions.map((p) => (
          <PositionRow key={p.id} position={p} locked={!ent.charges} />
        ))}
      </div>

      {/* recent closed */}
      <SectionTitle>Recently closed</SectionTitle>
      <div className="space-y-2">
        {recentClosed.map((p) => (
          <ClosedTradeRow key={p.id} position={p} locked={!ent.charges} />
        ))}
      </div>

      <p className="text-center text-[11px] text-ink-muted mt-6">
        Closed {recentClosed.length ? shortDate(recentClosed[0].closedAt!) : ''} · figures estimated unless reconciled
      </p>
    </div>
  );
}

function Mini({ label, value, cls }: { label: string; value: string; cls?: string }) {
  return (
    <div className="rounded-lg bg-canvas/40 py-2">
      <p className="text-[10px] uppercase tracking-wide text-ink-muted">{label}</p>
      <p className={cx('tabular text-xs font-semibold mt-0.5', cls)}>{value}</p>
    </div>
  );
}
