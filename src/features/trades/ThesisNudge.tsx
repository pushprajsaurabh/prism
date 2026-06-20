/**
 * Non-blocking nudge (ask #4) for trades missing their "why".
 * A slim, lightweight banner that opens the QuickThesisSheet and walks the
 * user through each gap one at a time. Disappears once everything has a thesis.
 */
import { useState } from 'react';
import { PenLine } from 'lucide-react';
import { useStore } from '@/state/store';
import { cx } from '@/components/ui';
import type { Position } from '@/types';
import { QuickThesisSheet } from './QuickThesisSheet';

export function ThesisNudge() {
  const { thesisGap } = useStore();
  const [active, setActive] = useState<Position | null>(null);

  if (thesisGap.count === 0) return null;

  const first = thesisGap.all[0];
  const sub =
    thesisGap.open.length && thesisGap.closed.length
      ? `${thesisGap.open.length} open · ${thesisGap.closed.length} closed`
      : thesisGap.open.length
        ? `${thesisGap.open.length} open ${plural(thesisGap.open.length, 'position')}`
        : `${thesisGap.closed.length} closed ${plural(thesisGap.closed.length, 'trade')}`;

  function openNext() {
    // pick the current first gap; after save the list shrinks and re-picks
    setActive(thesisGap.all[0] ?? null);
  }

  function onClose() {
    // re-open the next gap if any remain and the user just saved one
    setActive(null);
  }

  return (
    <>
      <button
        onClick={openNext}
        className={cx(
          'w-full mt-3 flex items-center gap-3 rounded-xl border border-brand/30 bg-brand/10 px-3 py-2.5 text-left',
          'active:scale-[0.99] transition'
        )}
      >
        <PenLine size={15} className="text-brand-soft shrink-0" strokeWidth={2} />
        <span className="flex-1">
          <span className="text-sm font-semibold block leading-tight">
            {thesisGap.count} {plural(thesisGap.count, 'trade')} missing the "why"
          </span>
          <span className="text-[11px] text-ink-muted">
            {sub} · a 20-sec note sharpens your coaching
          </span>
        </span>
        <span className="text-xs text-brand-soft font-semibold shrink-0">
          Add for {first?.symbol} →
        </span>
      </button>
      <QuickThesisSheet position={active} onClose={onClose} />
    </>
  );
}

function plural(n: number, word: string): string {
  return n === 1 ? word : `${word}s`;
}
