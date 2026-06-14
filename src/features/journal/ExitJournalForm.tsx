/** Exit journal — PRD §F3.3. Prompted with the thesis-vs-outcome contrast. */
import { useMemo, useState } from 'react';
import type { JournalEntry, PlanAdherence, Position, RetakeAnswer, TradeEvent } from '@/types';
import { Badge, Button, PillGroup, cx } from '@/components/ui';
import { EMOTION_TAGS, EXIT_REASONS } from '@/data/taxonomy';
import { inr, pnlColor } from '@/lib/format';
import { Field, FreeText } from './JournalField';

const ADHERENCE: { value: PlanAdherence; label: string }[] = [
  { value: 'followed', label: 'Followed plan' },
  { value: 'deviated-better', label: 'Deviated — better' },
  { value: 'deviated-worse', label: 'Deviated — worse' },
];

const RETAKE: { value: RetakeAnswer; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'modified', label: 'Modified' },
];

export function ExitJournalForm({
  event,
  position,
  onSubmit,
}: {
  event: TradeEvent;
  position?: Position;
  onSubmit: (data: Partial<JournalEntry>) => void;
}) {
  const [reason, setReason] = useState<JournalEntry['exitReason']>(undefined);
  const [reflection, setReflection] = useState('');
  const [adherence, setAdherence] = useState<JournalEntry['planAdherence']>(undefined);
  const [emotions, setEmotions] = useState<JournalEntry['emotions']>([]);
  const [retake, setRetake] = useState<JournalEntry['retake']>(undefined);

  const exitPrice = event.price;
  const gross = position ? (exitPrice - position.avgPrice) * position.qty : 0;

  const valid = useMemo(
    () => reason && reflection.trim().length >= 80 && adherence && (emotions?.length ?? 0) > 0 && retake,
    [reason, reflection, adherence, emotions, retake]
  );

  function toggleEmotion(t: NonNullable<JournalEntry['emotions']>[number]) {
    setEmotions((prev = []) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-canvas-raised border border-line p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold">{event.symbol}</span>
          <Badge tone={event.product === 'MTF' ? 'mtf' : 'neutral'}>{event.product}</Badge>
          <Badge tone="neg">SELL</Badge>
        </div>
        <span className="text-xs text-ink-muted tabular">
          {event.qty} @ {inr(event.price, { decimals: 1 })}
        </span>
      </div>

      {/* thesis-vs-outcome contrast (the magic of the exit journal) */}
      {position && (
        <div className="rounded-xl bg-brand/10 border border-brand/30 p-3 space-y-1.5">
          <p className="text-[11px] uppercase tracking-wider text-brand-soft font-semibold">Your entry vs your exit</p>
          <p className="text-sm">
            You entered planning a <strong>{position.strategyTag}</strong>
            {position.targetPrice ? <> to <strong>{inr(position.targetPrice, { decimals: 0 })}</strong></> : null}
            {position.stopLoss ? <> with SL <strong>{inr(position.stopLoss, { decimals: 0 })}</strong></> : null}.
          </p>
          <p className="text-sm">
            You exited at <strong>{inr(exitPrice, { decimals: 1 })}</strong> after {position.daysHeld} days —{' '}
            <span className={cx('font-semibold', pnlColor(gross))}>{inr(gross, { sign: true })} gross</span>.
          </p>
          <p className="text-xs text-ink-muted italic">"{position.thesis}"</p>
        </div>
      )}

      <Field label="Exit reason" required>
        <PillGroup options={EXIT_REASONS} value={reason ?? ''} onChange={(v) => setReason(v)} />
      </Field>

      <Field label="Reflection" required hint="What actually happened?">
        <FreeText
          value={reflection}
          onChange={setReflection}
          placeholder="Did it play out? What would you do differently?"
        />
      </Field>

      <Field label="Plan adherence" required>
        <PillGroup options={ADHERENCE} value={adherence ?? ''} onChange={(v) => setAdherence(v)} />
      </Field>

      <Field label="Emotional state" required>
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

      <Field label="Would you re-take this trade?" required>
        <PillGroup options={RETAKE} value={retake ?? ''} onChange={(v) => setRetake(v)} />
      </Field>

      <Button
        full
        disabled={!valid}
        onClick={() =>
          onSubmit({
            kind: 'exit',
            exitReason: reason,
            reflection,
            planAdherence: adherence,
            emotions,
            retake,
          })
        }
      >
        {valid ? 'Save & see the truth' : 'Fill required fields to continue'}
      </Button>
    </div>
  );
}
