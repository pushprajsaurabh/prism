/**
 * Position detail — full True Cost Card, thesis, lot/charge timeline, and (for
 * closed trades) the AI Post-Mortem trigger (PRD §F5.3).
 */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '@/state/store';
import { entitlements } from '@/lib/entitlements';
import { TrueCostCard } from '@/components/TrueCostCard';
import { PenLine, Lock, ChevronLeft } from 'lucide-react';
import { Badge, Button, Card, SectionTitle } from '@/components/ui';
import { inr, shortDate } from '@/lib/format';
import { PostMortemCard } from '@/features/coach/PostMortemCard';
import { useAddTrade } from '@/features/trades/AddTradeContext';
import { QuickThesisSheet } from '@/features/trades/QuickThesisSheet';

export function PositionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { allPositions, subscription } = useStore();
  const { open: openAddTrade } = useAddTrade();
  const [thesisOpen, setThesisOpen] = useState(false);
  const ent = entitlements(subscription.tier);
  const position = allPositions.find((p) => p.id === id);

  if (!position) {
    return (
      <div className="pt-10 text-center text-ink-muted">
        <p>Position not found.</p>
        <Button variant="ghost" className="mt-4" onClick={() => navigate('/app')}>← Back</Button>
      </div>
    );
  }

  const isClosed = position.status === 'closed';
  const needsThesis = !isClosed && !(position.thesis && position.thesis.trim().length >= 10);
  const needsReflection = isClosed && !(position.reflection && position.reflection.trim().length >= 10);

  return (
    <div className="pb-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-ink-muted mt-3 hover:text-ink-soft transition-colors focus-ring rounded">
        <ChevronLeft size={14} />Back
      </button>

      <div className="flex items-center gap-2 mt-3">
        <h1 className="text-2xl font-bold">{position.symbol}</h1>
        <Badge tone={position.product === 'MTF' ? 'mtf' : 'neutral'}>{position.product}</Badge>
        <Badge tone={isClosed ? 'neutral' : 'pos'}>{isClosed ? 'Closed' : 'Open'}</Badge>
      </div>
      <p className="text-sm text-ink-muted">{position.name} · {position.exchange}</p>

      <div className="mt-4">
        <TrueCostCard position={position} locked={!ent.charges} onUpgrade={() => navigate('/upgrade')} />
      </div>

      {/* manual actions on an open position (ask #2/#3) */}
      {!isClosed && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => openAddTrade({ mode: 'sell', positionId: position.id })}>
            Log a sell
          </Button>
          <Button variant="secondary" onClick={() => openAddTrade({ mode: 'buy', symbol: position.symbol })}>
            Add to position
          </Button>
        </div>
      )}

      {/* thesis-missing prompt (ask #4) */}
      {(needsThesis || needsReflection) && (
        <Card accent="brand" className="mt-4" onClick={() => setThesisOpen(true)}>
          <div className="flex items-center gap-3">
            <PenLine size={15} className="text-brand-soft shrink-0" strokeWidth={2} />
            <div className="flex-1">
              <p className="text-sm font-semibold text-ink">
                {needsThesis ? 'This trade has no thesis yet' : 'No exit reflection yet'}
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Add the "why" in 20 seconds — it sharpens your coaching.
              </p>
            </div>
            <span className="text-brand-soft text-sm font-semibold shrink-0">Add →</span>
          </div>
        </Card>
      )}

      {/* thesis & plan */}
      {position.thesis && (
        <>
          <SectionTitle>Your thesis</SectionTitle>
          <Card>
            <p className="text-sm leading-relaxed">{position.thesis}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {position.strategyTag && <Badge tone="brand">{position.strategyTag}</Badge>}
              {position.horizon && <Badge>Horizon {position.horizon}</Badge>}
              {position.targetPrice ? <Badge tone="pos">Target {inr(position.targetPrice, { decimals: 0 })}</Badge> : null}
              {position.stopLoss ? <Badge tone="neg">SL {inr(position.stopLoss, { decimals: 0 })}</Badge> : null}
              {position.ideaSource && <Badge>{position.ideaSource}</Badge>}
            </div>
            {position.emotions?.length ? (
              <p className="text-[11px] text-ink-muted mt-2">Felt: {position.emotions.join(', ')}</p>
            ) : null}
          </Card>
        </>
      )}

      {/* timeline */}
      <SectionTitle>Timeline</SectionTitle>
      <Card>
        <ol className="space-y-3">
          <TimelineItem
            date={shortDate(position.openedAt)}
            title={`Entry — ${position.qty} @ ${inr(position.avgPrice, { decimals: 1 })}`}
            sub={position.product === 'MTF' ? 'MTF interest clock started (T+1)' : 'Delivery'}
          />
          {position.product === 'MTF' && !isClosed && (
            <TimelineItem date="Daily" title="Interest accruing" sub="Breakeven rising each day" warn />
          )}
          {isClosed && position.exitPrice && (
            <TimelineItem
              date={position.closedAt ? shortDate(position.closedAt) : ''}
              title={`Exit — ${position.qty} @ ${inr(position.exitPrice, { decimals: 1 })}`}
              sub={position.exitReason}
            />
          )}
        </ol>
      </Card>

      {/* exit reflection */}
      {isClosed && position.reflection && (
        <>
          <SectionTitle>Exit reflection</SectionTitle>
          <Card>
            <p className="text-sm leading-relaxed">{position.reflection}</p>
            <p className="text-[11px] text-ink-muted mt-2">
              Plan adherence: {position.planAdherence} · re-take: {position.retake}
            </p>
          </Card>
        </>
      )}

      {/* post-mortem (closed + entitled) */}
      {isClosed && (
        <>
          <SectionTitle>AI Post-Mortem</SectionTitle>
          {ent.ai ? (
            <PostMortemCard position={position} />
          ) : (
            <Card className="text-center" onClick={() => navigate('/upgrade')}>
              <p className="text-sm blurred mb-3">
                This is your 3rd social-media-sourced loss. The pattern is not three coincidences…
              </p>
              <Button variant="secondary" size="sm" onClick={() => navigate('/upgrade')}>
                <Lock size={12} className="inline mr-1.5 -mt-0.5" />
                Unlock AI coaching
              </Button>
            </Card>
          )}
        </>
      )}

      <QuickThesisSheet position={thesisOpen ? position : null} onClose={() => setThesisOpen(false)} />
    </div>
  );
}

function TimelineItem({ date, title, sub, warn }: { date: string; title: string; sub?: string; warn?: boolean }) {
  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        <span className={`h-2.5 w-2.5 rounded-full ${warn ? 'bg-warn' : 'bg-brand'}`} />
        <span className="w-px flex-1 bg-line mt-1" />
      </div>
      <div className="-mt-1">
        <p className="text-[11px] text-ink-muted">{date}</p>
        <p className="text-sm font-medium">{title}</p>
        {sub && <p className="text-xs text-ink-muted">{sub}</p>}
      </div>
    </li>
  );
}
