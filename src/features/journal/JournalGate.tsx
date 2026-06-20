/**
 * The Journal Gate (PRD §F3.1) — the behavioral spine.
 * Pending journal-required events are presented BEFORE the dashboard; analysis
 * & coaching stay blocked until they're done. Mercy rules: Quick Capture,
 * defer-once-24h, swipeable batch queue. True Cost cards remain peekable —
 * we never hide what the user's money is doing.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Eye, CheckCircle } from 'lucide-react';
import { useStore } from '@/state/store';
import { Badge, Button, Sheet, cx } from '@/components/ui';
import { TrueCostCard } from '@/components/TrueCostCard';
import { computeCharges, computeTruePnl } from '@/lib/charges';
import { inr, pnlColor } from '@/lib/format';
import type { JournalEntry, Position, TradeEvent } from '@/types';
import { EntryJournalForm } from './EntryJournalForm';
import { ExitJournalForm } from './ExitJournalForm';

export function JournalGate() {
  const navigate = useNavigate();
  const { pendingGateEvents, allPositions, openPositions, completeJournal, deferEvent, confirmInferredPrice } =
    useStore();

  const [idx, setIdx] = useState(0);
  const [summaryFor, setSummaryFor] = useState<{ event: TradeEvent; position?: Position } | null>(null);
  const [peek, setPeek] = useState(false);
  const startedAt = useRef(Date.now());

  const queue = pendingGateEvents;
  const total = queue.length;
  const current = queue[Math.min(idx, total - 1)];

  useEffect(() => {
    startedAt.current = Date.now();
  }, [current?.id]);

  useEffect(() => {
    if (total === 0 && !summaryFor) navigate('/app', { replace: true });
  }, [total, summaryFor, navigate]);

  const position = useMemo(
    () => allPositions.find((p) => p.id === current?.positionId),
    [allPositions, current]
  );

  if (!current && !summaryFor) return null;

  function handleSubmit(data: Partial<JournalEntry>) {
    if (!current) return;
    const duration = Math.round((Date.now() - startedAt.current) / 1000);
    const text = (data.thesis ?? data.reflection ?? '').trim();
    const lowEffort = duration < 20 && text.length < 90;
    completeJournal(current.id, { ...data, durationSeconds: duration, lowEffort, retrospective: current.retrospective });

    if (data.kind === 'exit') {
      setSummaryFor({ event: current, position });
    } else {
      setIdx(0);
    }
  }

  function handleDefer() {
    if (!current) return;
    deferEvent(current.id);
    setIdx(0);
  }

  // ----- closed-trade truth reward -----
  if (summaryFor) {
    return (
      <ClosedTradeSummary
        event={summaryFor.event}
        position={summaryFor.position}
        onContinue={() => {
          setSummaryFor(null);
          setIdx(0);
        }}
      />
    );
  }

  // ----- inferred event: confirm the estimated price first -----
  if (current.inferred) {
    return (
      <InferredConfirm
        event={current}
        onConfirm={(price) => confirmInferredPrice(current.id, price)}
      />
    );
  }

  const isExit = current.type === 'EXIT_FULL' || current.type === 'EXIT_PARTIAL';
  const currentIdx = Math.min(idx, total - 1);

  return (
    <div className="app-frame min-h-screen flex flex-col bg-canvas">
      {/* Gate header */}
      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md border-b border-line">
        <div className="px-4 pt-4 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 22 22" fill="none" aria-hidden>
                <polygon points="11,2 20,18 2,18" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinejoin="round" />
                <line x1="11" y1="2" x2="11" y2="18" stroke="#818cf8" strokeWidth="1.5" opacity="0.6" />
              </svg>
              <span className="font-semibold text-sm text-ink">Journal</span>
            </div>
            <Badge tone="warn">
              <Clock size={10} strokeWidth={2.5} />
              {total} pending
            </Badge>
          </div>

          {/* Progress bar */}
          <div className="flex gap-1.5">
            {queue.map((_, i) => (
              <div
                key={i}
                className={cx(
                  'h-1 flex-1 rounded-full transition-all duration-300',
                  i < currentIdx ? 'bg-brand/40' : i === currentIdx ? 'bg-brand' : 'bg-line'
                )}
              />
            ))}
          </div>

          <p className="text-[11px] text-ink-muted mt-2.5">
            Dashboard unlocks once these are done. {currentIdx + 1} of {total}
          </p>
        </div>
      </header>

      <div className="flex-1 px-4 py-5 overflow-y-auto no-scrollbar">
        <h1 className="text-xl font-bold text-ink mb-4">
          {isExit
            ? 'Reflect on this exit'
            : current.type === 'ENTRY_ADD'
              ? 'You added to a position'
              : 'New trade — why?'}
        </h1>

        {isExit ? (
          <ExitJournalForm event={current} position={position} onSubmit={handleSubmit} />
        ) : (
          <EntryJournalForm
            event={current}
            existingPosition={current.type === 'ENTRY_ADD' ? position : undefined}
            onSubmit={handleSubmit}
          />
        )}

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={handleDefer}
            disabled={current.journalStatus === 'deferred'}
            className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink-soft disabled:opacity-40 transition-colors focus-ring rounded"
          >
            <Clock size={12} strokeWidth={2} />
            Defer 24h
          </button>
          <button
            onClick={() => setPeek(true)}
            className="flex items-center gap-1.5 text-xs text-brand-soft hover:text-brand transition-colors focus-ring rounded"
          >
            <Eye size={12} strokeWidth={2} />
            Peek positions
          </button>
        </div>
      </div>

      {/* True Cost peek sheet */}
      <Sheet open={peek} onClose={() => setPeek(false)} title="Your money is still working">
        <div className="space-y-3">
          {openPositions.slice(0, 3).map((p) => (
            <TrueCostCard key={p.id} position={p} />
          ))}
        </div>
      </Sheet>
    </div>
  );
}

// ---------- Inferred price confirm ----------
function InferredConfirm({ event, onConfirm }: { event: TradeEvent; onConfirm: (price: number) => void }) {
  const [price, setPrice] = useState(String(event.price));
  return (
    <div className="app-frame min-h-screen flex flex-col px-4 pt-10 pb-8 bg-canvas">
      <Badge tone="warn" className="self-start mb-4">
        Detected while you were away
      </Badge>
      <h1 className="text-2xl font-bold text-ink">
        We think you sold {event.qty} {event.symbol}
      </h1>
      <p className="mt-2 text-ink-muted text-sm leading-relaxed">
        Zerodha only exposes today's trades, so we inferred this from your holdings changing. Roughly what price
        did you sell at? You can fix it precisely later by importing your Console tradebook.
      </p>

      <div className="mt-6 flex items-center rounded-2xl bg-canvas-card border border-line px-4 overflow-hidden">
        <span className="text-ink-muted font-semibold">₹</span>
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          type="number"
          inputMode="decimal"
          className="flex-1 bg-transparent py-4 px-2 text-xl tabular outline-none text-ink"
        />
      </div>
      <p className="text-[11px] text-ink-muted mt-2">Estimated {inr(event.price, { decimals: 1 })} from avg-price algebra.</p>

      <div className="flex-1" />
      <Button full onClick={() => onConfirm(Number(price))}>
        Confirm — now reflect on it
      </Button>
      <Button full variant="ghost" className="mt-2" onClick={() => onConfirm(Number(price))}>
        Import tradebook instead (2 min) →
      </Button>
    </div>
  );
}

// ---------- Closed-trade truth reward ----------
function ClosedTradeSummary({
  event,
  position,
  onContinue,
}: {
  event: TradeEvent;
  position?: Position;
  onContinue: () => void;
}) {
  const snapshot: Position | undefined = position
    ? { ...position, status: 'closed', exitPrice: event.price, qty: event.qty }
    : undefined;
  const breakdown = snapshot ? computeCharges(snapshot) : null;
  const truth = snapshot && breakdown ? computeTruePnl(snapshot, breakdown) : null;

  return (
    <div className="app-frame min-h-screen flex flex-col px-4 pt-10 pb-8 bg-canvas">
      <div className="text-center mb-6">
        <div className="mx-auto h-16 w-16 rounded-full bg-pos-muted border border-pos/20 grid place-items-center mb-3">
          <CheckCircle size={28} className="text-pos" strokeWidth={1.75} />
        </div>
        <h1 className="text-2xl font-bold text-ink">{event.symbol} — closed</h1>
        <p className="text-ink-muted text-sm mt-1">Journaled. Here's the truth.</p>
      </div>

      {truth && snapshot && breakdown ? (
        <div className="rounded-2xl bg-canvas-card border border-line p-5 space-y-0 divide-y divide-line">
          <StatRow label="Gross realized" value={inr(truth.gross, { sign: true })} cls={pnlColor(truth.gross)} />
          <StatRow label="Total charges" value={inr(-truth.charges)} cls="text-neg">
            {breakdown.interestAccrued ? (
              <p className="text-[11px] text-ink-muted mt-0.5">
                incl. {inr(breakdown.interestAccrued)} MTF interest over {snapshot.daysHeld} days
              </p>
            ) : null}
          </StatRow>
          <div className="flex items-center justify-between pt-4 pb-1">
            <span className="font-semibold text-ink">True net P&L</span>
            <span className={cx('tabular text-2xl font-bold', pnlColor(truth.truePnl))}>
              {inr(truth.truePnl, { sign: true })}
            </span>
          </div>
          {truth.chargesPctOfGross !== undefined && (
            <div className="rounded-xl bg-canvas-elevated p-3 text-sm mt-3">
              Charges ate <strong className="text-warn">{truth.chargesPctOfGross}%</strong> of your gross.
              <span className="text-ink-muted"> Held {snapshot.daysHeld} days.</span>
            </div>
          )}
        </div>
      ) : (
        <p className="text-center text-ink-muted">Trade recorded.</p>
      )}

      <div className="flex-1" />
      <Button full onClick={onContinue} className="mt-6">Continue</Button>
    </div>
  );
}

function StatRow({ label, value, cls, children }: { label: string; value: string; cls?: string; children?: React.ReactNode }) {
  return (
    <div className="py-3 first:pt-0">
      <div className="flex items-center justify-between">
        <span className="text-sm text-ink-muted">{label}</span>
        <span className={cx('tabular text-base font-semibold', cls)}>{value}</span>
      </div>
      {children}
    </div>
  );
}
