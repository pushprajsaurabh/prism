/**
 * Retro-journal prompts (PRD J1.5) — relaxed, NON-blocking backfill of thesis
 * for pre-Prism positions. Only *new* trade events trigger the mandatory gate.
 */
import { useState } from 'react';
import { useStore } from '@/state/store';
import { Badge, Button, Card } from '@/components/ui';
import { RETRO_PROMPT_POSITION_IDS } from '@/data/fixtures';
import { inr } from '@/lib/format';

export function RetroStep() {
  const { openPositions, finishOnboarding } = useStore();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const prompts = openPositions.filter((p) => RETRO_PROMPT_POSITION_IDS.includes(p.id));

  return (
    <div className="flex-1 flex flex-col px-6 pt-2 pb-8">
      <h1 className="text-2xl font-bold">Backfill your thesis</h1>
      <p className="mt-1 text-ink-muted text-sm">
        Optional, but it makes your first coaching far sharper. Why did you enter these? Quick notes from memory
        are fine — we'll mark them retrospective.
      </p>

      <div className="mt-6 flex-1 space-y-3 overflow-y-auto no-scrollbar">
        {prompts.map((p) => (
          <Card key={p.id}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{p.symbol}</span>
                <Badge tone={p.product === 'MTF' ? 'mtf' : 'neutral'}>{p.product}</Badge>
                <Badge tone="warn">Retrospective</Badge>
              </div>
              <span className="text-xs text-ink-muted">{p.qty} @ {inr(p.avgPrice, { decimals: 1 })}</span>
            </div>
            {done[p.id] ? (
              <p className="text-sm text-pos flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Thesis saved
              </p>
            ) : (
              <textarea
                placeholder="Why did you buy this? (from memory)"
                onBlur={(e) => e.target.value.trim().length > 5 && setDone((d) => ({ ...d, [p.id]: true }))}
                className="w-full h-16 rounded-xl bg-canvas-raised border border-line p-3 text-sm resize-none"
              />
            )}
          </Card>
        ))}
      </div>

      <div className="space-y-2 pt-4">
        <Button full onClick={finishOnboarding}>
          {Object.keys(done).length > 0 ? 'Done — go to my dashboard' : 'Go to my dashboard'}
        </Button>
        <Button full variant="ghost" onClick={finishOnboarding}>
          Skip for now — I'll do this later
        </Button>
      </div>
    </div>
  );
}
