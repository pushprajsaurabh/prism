/** Entry journal — PRD §F3.2. Quick Capture: structured fields + ≥80-char thesis. */
import { useMemo, useState } from 'react';
import type { JournalEntry, Position, TradeEvent } from '@/types';
import { Badge, Button, PillGroup, Stars, cx } from '@/components/ui';
import { EMOTION_TAGS, HORIZONS, IDEA_SOURCES, MTF_REASONS, STRATEGY_TAGS } from '@/data/taxonomy';
import { inr } from '@/lib/format';
import { Field, FreeText, NumberInput } from './JournalField';

export function EntryJournalForm({
  event,
  existingPosition,
  onSubmit,
}: {
  event: TradeEvent;
  existingPosition?: Position;
  onSubmit: (data: Partial<JournalEntry>) => void;
}) {
  const isMtf = event.product === 'MTF';
  const isAdd = event.type === 'ENTRY_ADD';

  const [strategy, setStrategy] = useState(existingPosition?.strategyTag ?? '');
  const [thesis, setThesis] = useState('');
  const [horizon, setHorizon] = useState<JournalEntry['horizon']>(undefined);
  const [target, setTarget] = useState<number | null>(null);
  const [stop, setStop] = useState<number | null>(null);
  const [noStop, setNoStop] = useState(false);
  const [conviction, setConviction] = useState(0);
  const [emotions, setEmotions] = useState<JournalEntry['emotions']>([]);
  const [ideaSource, setIdeaSource] = useState<JournalEntry['ideaSource']>(undefined);
  const [mtfReason, setMtfReason] = useState<JournalEntry['mtfReason']>(undefined);
  const [maxCarry, setMaxCarry] = useState('');

  const valid = useMemo(() => {
    return (
      strategy &&
      thesis.trim().length >= 80 &&
      horizon &&
      conviction > 0 &&
      (emotions?.length ?? 0) > 0 &&
      ideaSource &&
      (!isMtf || mtfReason)
    );
  }, [strategy, thesis, horizon, conviction, emotions, ideaSource, isMtf, mtfReason]);

  function toggleEmotion(t: NonNullable<JournalEntry['emotions']>[number]) {
    setEmotions((prev = []) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  return (
    <div className="space-y-6">
      {/* trade header */}
      <div className="rounded-xl bg-canvas-raised border border-line p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold">{event.symbol}</span>
          <Badge tone={isMtf ? 'mtf' : 'neutral'}>{event.product}</Badge>
          <Badge tone="pos">BUY</Badge>
        </div>
        <span className="text-xs text-ink-muted tabular">
          {event.qty} @ {inr(event.price, { decimals: 1 })}
        </span>
      </div>

      {/* ENTRY_ADD loaded question */}
      {isAdd && existingPosition && (
        <div className="rounded-xl bg-warn/10 border border-warn/30 p-3">
          <p className="font-semibold text-warn text-sm">You're adding. Is this plan or hope?</p>
          <p className="text-xs text-ink-muted mt-1">
            Original thesis: "{existingPosition.thesis}"
          </p>
          <p className="text-xs text-ink-muted mt-1">
            Entry {inr(existingPosition.avgPrice, { decimals: 1 })} · now {inr(existingPosition.ltp, { decimals: 1 })}
          </p>
        </div>
      )}

      <Field label="Strategy / Setup" required>
        <PillGroup options={STRATEGY_TAGS} value={strategy} onChange={setStrategy} />
      </Field>

      <Field label="Trade thesis" required hint="Why this stock, why now?">
        <FreeText value={thesis} onChange={setThesis} placeholder="What's the edge? What invalidates it?" />
      </Field>

      <Field label="Time horizon" required>
        <PillGroup options={HORIZONS} value={horizon ?? ''} onChange={(v) => setHorizon(v)} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Target price" hint="optional">
          <NumberInput value={target} onChange={setTarget} placeholder="—" />
        </Field>
        <Field label="Stop-loss" hint={isMtf ? 'coached for MTF' : 'optional'}>
          {noStop ? (
            <button
              onClick={() => setNoStop(false)}
              className="w-full rounded-xl bg-neg/10 border border-neg/30 text-neg text-xs py-3"
            >
              No stop set · tap to add
            </button>
          ) : (
            <NumberInput value={stop} onChange={setStop} placeholder="—" />
          )}
        </Field>
      </div>
      {isMtf && !noStop && stop === null && (
        <button onClick={() => setNoStop(true)} className="text-xs text-ink-muted -mt-3">
          Skip — I have no stop
        </button>
      )}

      <Field label="Conviction" required>
        <Stars value={conviction} onChange={setConviction} />
      </Field>

      <Field label="Emotional state" required hint="select all that apply">
        <div className="flex flex-wrap gap-2">
          {EMOTION_TAGS.map((t) => (
            <button
              key={t}
              onClick={() => toggleEmotion(t)}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm border transition',
                emotions?.includes(t)
                  ? 'bg-brand/20 border-brand text-brand-soft'
                  : 'bg-canvas-raised border-line text-ink-muted'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Idea source" required>
        <PillGroup options={IDEA_SOURCES} value={ideaSource ?? ''} onChange={(v) => setIdeaSource(v)} />
      </Field>

      {isMtf && (
        <>
          <Field label="Why MTF?" required>
            <PillGroup options={MTF_REASONS} value={mtfReason ?? ''} onChange={(v) => setMtfReason(v)} />
          </Field>
          <Field label="Max acceptable carry" hint="coached — how long will you pay interest?">
            <input
              value={maxCarry}
              onChange={(e) => setMaxCarry(e.target.value)}
              placeholder="e.g. 3 weeks, or ₹1,500"
              className="w-full rounded-xl bg-canvas-raised border border-line p-3 text-sm outline-none focus:border-brand-soft"
            />
          </Field>
        </>
      )}

      <Button
        full
        disabled={!valid}
        onClick={() =>
          onSubmit({
            kind: 'entry',
            strategyTag: strategy,
            thesis,
            horizon,
            targetPrice: target,
            stopLoss: noStop ? null : stop,
            conviction,
            emotions,
            ideaSource,
            mtfReason,
            maxCarry: maxCarry || null,
          })
        }
      >
        {valid ? 'Save & continue' : 'Fill required fields to continue'}
      </Button>
    </div>
  );
}
