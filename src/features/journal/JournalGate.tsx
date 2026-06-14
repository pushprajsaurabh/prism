/**
 * The Journal Gate (PRD §F3.1) — the behavioral spine.
 * Pending journal-required events are presented BEFORE the dashboard; analysis
 * & coaching stay blocked until they're done. Mercy rules: Quick Capture,
 * defer-once-24h, swipeable batch queue. True Cost cards remain peekable —
 * we never hide what the user's money is doing.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

  // queue is recomputed as events complete/defer; clamp index
  const queue = pendingGateEvents;
  const total = queue.length;
  const current = queue[Math.min(idx, total - 1)];

  useEffect(() => {
    startedAt.current = Date.now();
  }, [current?.id]);

  // when nothing left to journal, release to dashboard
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
      setIdx(0); // queue shrinks; show next pending from top
    }
  }

  function handleDefer() {
    if (!current) return;
    deferEvent(current.id);
    setIdx(0);
  }

  // ----- closed-trade truth reward (the dopamine, PRD §F3.3) -----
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

  // ----- inferred event: confirm the estimated price first (PRD §F2.2) -----
  if (current.inferred) {
    return (
      <InferredConfirm
        event={current}
        onConfirm={(price) => confirmInferredPrice(current.id, price)}
      />
    );
  }

  const isExit = current.type === 'EXIT_FULL' || current.type === 'EXIT_PARTIAL';

  return (
    <div className="app-frame min-h-screen flex flex-col">
      {/* gate header */}
      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur border-b border-line px-5 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-brand">◭</span>
            <span className="font-semibold text-sm">Journal Gate</span>
          </div>
          <Badge tone="warn">{total} pending</Badge>
        </div>
        <div className="flex gap-1">
          {queue.map((e, i) => (
            <div
              key={e.id}
              className={cx('h-1 flex-1 rounded-full', i === Math.min(idx, total - 1) ? 'bg-brand' : 'bg-line')}
            />
          ))}
        </div>
        <p className="text-[11px] text-ink-muted mt-2">
          Your dashboard & coach unlock once these are done. Journaling keeps your data honest.
        </p>
      </header>

      <div className="flex-1 px-5 py-5 overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">
            {isExit ? 'Reflect on this exit' : current.type === 'ENTRY_ADD' ? 'You added to a position' : 'New trade — why?'}
          </h1>
          <span className="text-xs text-ink-muted">
            {Math.min(idx + 1, total)} / {total}
          </span>
        </div>

        {isExit ? (
          <ExitJournalForm event={current} position={position} onSubmit={handleSubmit} />
        ) : (
          <EntryJournalForm
            event={current}
            existingPosition={current.type === 'ENTRY_ADD' ? position : undefined}
            onSubmit={handleSubmit}
          />
        )}

        <div className="mt-5 flex items-center justify-between">
          <button
            onClick={handleDefer}
            disabled={current.journalStatus === 'deferred'}
            className="text-xs text-ink-muted hover:text-ink-soft disabled:opacity-40"
          >
            ⏱ Defer 24h — I need to think
          </button>
          <button onClick={() => setPeek(true)} className="text-xs text-brand-soft">
            Peek my positions
          </button>
        </div>
      </div>

      {/* True Cost cards remain visible inside the gate */}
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
    <div className="app-frame min-h-screen flex flex-col px-6 pt-10 pb-8">
      <Badge tone="warn" className="self-start">Detected while you were away</Badge>
      <h1 className="text-2xl font-bold mt-4">
        We think you sold {event.qty} {event.symbol}
      </h1>
      <p className="mt-2 text-ink-muted text-sm">
        Zerodha only exposes today's trades, so we inferred this from your holdings changing. Roughly what price
        did you sell at? You can fix it precisely later by importing your Console tradebook.
      </p>

      <div className="mt-6 flex items-center rounded-xl bg-canvas-raised border border-line px-3">
        <span className="text-ink-muted">₹</span>
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          type="number"
          className="flex-1 bg-transparent py-4 px-2 text-lg tabular outline-none"
        />
      </div>
      <p className="text-[11px] text-ink-muted mt-2">Estimated {inr(event.price, { decimals: 1 })} from avg-price algebra.</p>

      <div className="flex-1" />
      <Button full onClick={() => onConfirm(Number(price))}>
        Confirm — now reflect on it
      </Button>
      <Button full variant="ghost" className="mt-2" onClick={() => onConfirm(Number(price))}>
        Import tradebook instead (2 min)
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
  // Build a closed snapshot for the engine if the position isn't already closed.
  const snapshot: Position | undefined = position
    ? { ...position, status: 'closed', exitPrice: event.price, qty: event.qty }
    : undefined;
  const breakdown = snapshot ? computeCharges(snapshot) : null;
  const truth = snapshot && breakdown ? computeTruePnl(snapshot, breakdown) : null;

  return (
    <div className="app-frame min-h-screen flex flex-col px-6 pt-10 pb-8">
      <div className="text-center mb-6">
        <div className="mx-auto h-14 w-14 rounded-full bg-pos/15 grid place-items-center text-pos text-2xl mb-3">
          ✓
        </div>
        <h1 className="text-2xl font-bold">{event.symbol} — closed & journaled</h1>
        <p className="text-ink-muted text-sm mt-1">Here's the truth, instantly.</p>
      </div>

      {truth && snapshot && breakdown ? (
        <div className="rounded-2xl bg-canvas-card border border-line p-5 space-y-3">
          <Row label="Gross realized" value={inr(truth.gross, { sign: true })} cls={pnlColor(truth.gross)} />
          <Row label="Total charges" value={inr(-truth.charges)} cls="text-neg" />
          {breakdown.interestAccrued ? (
            <p className="text-[11px] text-ink-muted -mt-1">
              incl. {inr(breakdown.interestAccrued)} MTF interest over {snapshot.daysHeld} days
            </p>
          ) : null}
          <div className="border-t border-line pt-3 flex items-center justify-between">
            <span className="font-semibold">True net P&L</span>
            <span className={cx('tabular text-2xl font-bold', pnlColor(truth.truePnl))}>
              {inr(truth.truePnl, { sign: true })}
            </span>
          </div>
          {truth.chargesPctOfGross !== undefined && (
            <div className="rounded-xl bg-canvas-raised p-3 text-sm">
              Charges ate <strong className="text-warn">{truth.chargesPctOfGross}%</strong> of your gross.
              <span className="text-ink-muted"> Held {snapshot.daysHeld} days.</span>
            </div>
          )}
        </div>
      ) : (
        <p className="text-center text-ink-muted">Trade recorded.</p>
      )}

      <div className="flex-1" />
      <Button full onClick={onContinue}>
        Continue
      </Button>
    </div>
  );
}

function Row({ label, value, cls }: { label: string; value: string; cls?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className={cx('tabular text-base', cls)}>{value}</span>
    </div>
  );
}
