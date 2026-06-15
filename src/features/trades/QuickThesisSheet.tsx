/**
 * Lightweight thesis capture (ask #4) — the low-friction counterpart to the
 * full Journal Gate. For trades where the "why" was skipped, this asks for just
 * the essentials (entry: setup + thesis; exit: reason + reflection) and writes
 * straight onto the position. Intentionally far shorter than the entry/exit forms.
 */
import { useState } from 'react';
import { useStore } from '@/state/store';
import { Badge, Button, PillGroup, Sheet, cx } from '@/components/ui';
import { EXIT_REASONS, IDEA_SOURCES, STRATEGY_TAGS } from '@/data/taxonomy';
import { inr } from '@/lib/format';
import type { ExitReason, IdeaSource, Position } from '@/types';

const MIN = 30;

export function QuickThesisSheet({ position, onClose }: { position: Position | null; onClose: () => void }) {
  return (
    <Sheet open={!!position} onClose={onClose}>
      {position && <Inner key={position.id} position={position} onClose={onClose} />}
    </Sheet>
  );
}

function Inner({ position, onClose }: { position: Position; onClose: () => void }) {
  const { saveQuickThesis } = useStore();
  const isExit = position.status === 'closed';

  const [strategy, setStrategy] = useState(position.strategyTag ?? '');
  const [ideaSource, setIdeaSource] = useState<IdeaSource | ''>(position.ideaSource ?? '');
  const [text, setText] = useState('');
  const [reason, setReason] = useState<ExitReason | ''>(position.exitReason ?? '');

  const valid = isExit ? !!reason && text.trim().length >= MIN : text.trim().length >= MIN;

  function save() {
    if (isExit) {
      saveQuickThesis(position.id, { exitReason: reason || undefined, reflection: text.trim() });
    } else {
      saveQuickThesis(position.id, {
        strategyTag: strategy || position.strategyTag,
        ideaSource: ideaSource || undefined,
        thesis: text.trim(),
      });
    }
    onClose();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="font-bold">{position.symbol}</span>
        <Badge tone={position.product === 'MTF' ? 'mtf' : 'neutral'}>{position.product}</Badge>
        <Badge tone={isExit ? 'neutral' : 'pos'}>{isExit ? 'Closed' : 'Open'}</Badge>
        <span className="text-xs text-ink-muted ml-auto tabular">
          {position.qty} @ {inr(position.avgPrice, { decimals: 1 })}
        </span>
      </div>

      <h2 className="text-lg font-bold leading-snug">
        {isExit ? `Why did you exit ${position.symbol}?` : `Why did you buy ${position.symbol}?`}
      </h2>

      {isExit ? (
        <div>
          <label className="text-sm font-semibold block mb-2">Exit reason</label>
          <PillGroup options={EXIT_REASONS} value={reason} onChange={(v) => setReason(v as ExitReason)} />
        </div>
      ) : (
        <>
          <div>
            <label className="text-sm font-semibold block mb-2">Setup</label>
            <PillGroup options={STRATEGY_TAGS} value={strategy} onChange={setStrategy} />
          </div>
          <div>
            <label className="text-sm font-semibold block mb-2">Idea source</label>
            <PillGroup options={IDEA_SOURCES} value={ideaSource} onChange={(v) => setIdeaSource(v as IdeaSource)} />
          </div>
        </>
      )}

      <div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={isExit ? 'What actually happened?' : 'What was the edge, from memory?'}
          className="w-full h-24 rounded-xl bg-canvas-raised border border-line p-3 text-sm resize-none outline-none focus:border-brand-soft"
        />
        <p className={cx('text-[11px] mt-1', text.trim().length >= MIN ? 'text-pos' : 'text-ink-muted')}>
          {text.trim().length}/{MIN} characters {text.trim().length >= MIN ? '✓' : 'minimum'}
        </p>
      </div>

      <Button full disabled={!valid} onClick={save}>
        {valid ? 'Save the why' : 'A line or two is enough'}
      </Button>
      <button onClick={onClose} className="w-full text-center text-xs text-ink-muted">
        Not now
      </button>
    </div>
  );
}
