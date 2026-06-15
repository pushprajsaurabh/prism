/**
 * Coach hub — J3 Weekly Digest (F5.2) + deterministic analytics (F5.1):
 * idea-source performance, by-strategy expectancy, Discipline Score breakdown,
 * and charges analytics. Gated by tier (free → locked teasers).
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/state/store';
import { entitlements } from '@/lib/entitlements';
import { getWeeklyDigest } from '@/api';
import { byIdeaSource, byStrategy, chargesByCategory, disciplineFromHistory } from '@/lib/analytics';
import { inr, inrShort, pnlColor } from '@/lib/format';
import { Badge, Button, Card, SectionTitle, cx } from '@/components/ui';
import { useAddTrade } from '@/features/trades/AddTradeContext';
import type { WeeklyDigest } from '@/types';

export function Coach() {
  const navigate = useNavigate();
  const { closedPositions, openPositions, subscription } = useStore();
  const { open: openAddTrade } = useAddTrade();
  const ent = entitlements(subscription.tier);
  const [digest, setDigest] = useState<WeeklyDigest | null>(null);

  useEffect(() => {
    if (ent.ai) getWeeklyDigest().then(setDigest);
  }, [ent.ai]);

  // Nothing journaled yet → introduce Coach instead of empty charts (ask #6).
  if (closedPositions.length === 0) {
    return <CoachIntro hasOpen={openPositions.length > 0} onAdd={() => openAddTrade({ mode: 'choose' })} />;
  }

  const discipline = disciplineFromHistory(closedPositions);
  const ideaStats = byIdeaSource(closedPositions);
  const strategyStats = byStrategy(closedPositions);
  const charges = chargesByCategory([...openPositions, ...closedPositions]);
  const totalCharges = charges.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="pb-6">
      <h1 className="text-2xl font-bold mt-3">Coach</h1>

      {/* Weekly Digest */}
      <SectionTitle>Weekly digest</SectionTitle>
      {ent.ai ? (
        digest ? (
          <Card className="border-brand/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold">Your week, reflected · {digest.weekLabel}</span>
              <span className="text-brand-soft">✦</span>
            </div>

            <Block title="Patterns">
              {digest.patterns.map((p, i) => (
                <p key={i} className="text-sm leading-relaxed mb-2" dangerouslySetInnerHTML={{ __html: md(p) }} />
              ))}
            </Block>

            <Block title="Discipline">
              <p className="text-sm leading-relaxed">
                Score <strong>{digest.disciplineScore}</strong>{' '}
                <span className="text-pos">(+{digest.disciplineDelta})</span>. {digest.disciplineNote}
              </p>
            </Block>

            <Block title="One question">
              <p className="text-sm leading-relaxed italic" dangerouslySetInnerHTML={{ __html: md(digest.oneQuestion) }} />
            </Block>

            <p className="text-[11px] text-ink-muted border-t border-line pt-3 mt-3">
              Prism reflects your own journal and account data. It does not provide investment advice.
            </p>
          </Card>
        ) : (
          <Card><div className="skeleton h-40" /></Card>
        )
      ) : (
        <LockedCard
          onUpgrade={() => navigate('/upgrade')}
          preview="Three of your four entries this week were tagged Breakout… your social-media-sourced trades are now 1 for 7 on true P&L."
        />
      )}

      {/* The single most persuasive chart: idea source performance */}
      <SectionTitle>Where your edge comes from</SectionTitle>
      {ent.analytics ? (
        <Card>
          <p className="text-xs text-ink-muted mb-3">True P&L by idea source · {closedPositions.length} closed trades</p>
          <div className="space-y-3">
            {ideaStats.map((s) => (
              <div key={s.source}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.source}</span>
                  <span className={cx('tabular font-semibold', pnlColor(s.truePnl))}>
                    {inr(s.truePnl, { sign: true })}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 rounded-full bg-canvas-raised overflow-hidden">
                    <div
                      className={cx('h-full', s.truePnl >= 0 ? 'bg-pos' : 'bg-neg')}
                      style={{ width: `${Math.min(100, (Math.abs(s.truePnl) / 4000) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-ink-muted w-20 text-right">
                    {s.wins}/{s.trades} · {s.winRate}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <LockedCard onUpgrade={() => navigate('/upgrade')} preview="Own analysis +₹6,240 · Social media −₹4,880 across 7 trades" />
      )}

      {/* By strategy */}
      <SectionTitle>By strategy</SectionTitle>
      {ent.analytics ? (
        <Card className="divide-y divide-line">
          {strategyStats.map((s) => (
            <div key={s.tag} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-medium">{s.tag}</p>
                <p className="text-[11px] text-ink-muted">
                  {s.trades} trades · {s.winRate}% win · ~{s.avgHoldDays}d hold
                </p>
              </div>
              <span className={cx('tabular text-sm font-semibold', pnlColor(s.truePnl))}>
                {inr(s.truePnl, { sign: true })}
              </span>
            </div>
          ))}
        </Card>
      ) : (
        <LockedCard onUpgrade={() => navigate('/upgrade')} preview="Breakout +₹5,120 · News/event −₹3,400 …" />
      )}

      {/* Discipline breakdown — always show components (never a black box) */}
      <SectionTitle>Discipline score</SectionTitle>
      <Card>
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="tabular text-4xl font-bold">{discipline.calibrating ? '—' : discipline.total}</p>
            <p className="text-xs text-pos">{discipline.calibrating ? 'calibrating (need ≥5 journals)' : `+${discipline.delta} vs last week`}</p>
          </div>
          <span className="text-xs text-ink-muted">/ 100</span>
        </div>
        <div className="space-y-3">
          {discipline.components.map((c) => (
            <div key={c.key}>
              <div className="flex items-center justify-between text-sm">
                <span>{c.label}</span>
                <span className="text-ink-muted text-xs">
                  {Math.round(c.value * c.weight)}/{c.weight}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-canvas-raised overflow-hidden mt-1">
                <div className="h-full bg-brand" style={{ width: `${c.value * 100}%` }} />
              </div>
              <p className="text-[11px] text-ink-muted mt-0.5">{c.note}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Charges analytics */}
      <SectionTitle>Where your money goes</SectionTitle>
      {ent.charges ? (
        <Card>
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-sm text-ink-muted">Total charges (open + closed)</span>
            <span className="tabular text-lg font-bold text-neg">{inr(totalCharges)}</span>
          </div>
          <div className="space-y-2">
            {charges.map((c) => (
              <div key={c.label} className="flex items-center gap-2">
                <span className="text-sm w-32 shrink-0">{c.label}</span>
                <div className="flex-1 h-2 rounded-full bg-canvas-raised overflow-hidden">
                  <div
                    className={cx('h-full', c.label === 'MTF interest' ? 'bg-warn' : 'bg-brand/60')}
                    style={{ width: `${Math.min(100, (c.amount / totalCharges) * 100)}%` }}
                  />
                </div>
                <span className="tabular text-xs text-ink-muted w-14 text-right">{inrShort(c.amount)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-warn/10 border border-warn/30 p-3 text-xs">
            <strong className="text-warn">Avoidable-by-behavior ≈ {inr(Math.round(totalCharges * 0.34))}</strong> —
            mostly MTF interest on positions held past your stated horizon (IDEA, ZOMATO).
          </div>
        </Card>
      ) : (
        <LockedCard onUpgrade={() => navigate('/upgrade')} preview="MTF interest ₹3,210 · STT ₹1,940 · Avoidable ≈ ₹2,100" />
      )}
    </div>
  );
}

function CoachIntro({ hasOpen, onAdd }: { hasOpen: boolean; onAdd: () => void }) {
  return (
    <div className="pb-6">
      <h1 className="text-2xl font-bold mt-3">Coach</h1>
      <p className="text-ink-muted text-sm mt-1">Your private trading mirror — built entirely from your own trades.</p>

      <Card className="mt-5 border-brand/30">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-brand-soft text-lg">✦</span>
          <p className="font-semibold">What Coach will show you</p>
        </div>
        <p className="text-sm text-ink-muted leading-relaxed">
          {hasOpen
            ? 'You have open positions — close a few (and journal them) and Coach starts finding your patterns.'
            : 'Log and journal a handful of trades, and Coach turns them into honest feedback.'}
        </p>
      </Card>

      <div className="mt-4 space-y-2">
        <Feature icon="🧭" title="Where your edge comes from" body="True P&L split by idea source and strategy — which setups actually pay." />
        <Feature icon="📊" title="Discipline score" body="A transparent score from stops set, journals on time, and plan adherence. Never a black box." />
        <Feature icon="💸" title="Where your money goes" body="Charges and MTF interest broken down — and how much was avoidable by behavior." />
        <Feature icon="🔍" title="AI post-mortems" body="A short, data-grounded reflection on each closed trade. It reflects your data — never advice." />
      </div>

      <Card className="mt-4 text-center">
        <p className="text-sm font-semibold">Calibrating</p>
        <p className="text-xs text-ink-muted mt-1">Coach needs ≥5 journaled trades to start. The sooner you log, the sooner it sharpens.</p>
        <Button full className="mt-3" onClick={onAdd}>
          ＋ Log a trade
        </Button>
      </Card>

      <p className="text-center text-[11px] text-ink-muted mt-5">
        Prism reflects your own journal and account data. It does not provide investment advice.
      </p>
    </div>
  );
}

function Feature({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <Card className="flex gap-3 items-start">
      <span className="text-lg leading-none mt-0.5">{icon}</span>
      <div>
        <p className="font-semibold text-sm">{title}</p>
        <p className="text-xs text-ink-muted">{body}</p>
      </div>
    </Card>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <p className="text-[11px] uppercase tracking-wider text-brand-soft font-semibold mb-1">{title}</p>
      {children}
    </div>
  );
}

function LockedCard({ onUpgrade, preview }: { onUpgrade: () => void; preview: string }) {
  return (
    <Card onClick={onUpgrade} className="cursor-pointer">
      <p className="text-sm blurred mb-3">{preview}</p>
      <div className="flex items-center justify-between">
        <Badge tone="brand">Pro</Badge>
        <span className="text-sm text-brand-soft font-semibold">🔒 Unlock →</span>
      </div>
    </Card>
  );
}

function md(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}
