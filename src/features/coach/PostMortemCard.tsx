/** AI Post-Mortem (PRD §F5.3) — on-demand, cached, rate-limited regeneration. */
import { useState } from 'react';
import { useStore } from '@/state/store';
import { Button, Card, cx } from '@/components/ui';
import type { Position, PostMortem } from '@/types';

export function PostMortemCard({ position }: { position: Position }) {
  const { fetchPostMortem, postMortems } = useStore();
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState<'up' | 'down' | null>(null);
  const cached: PostMortem | undefined = postMortems[position.id];

  async function generate() {
    setLoading(true);
    await fetchPostMortem(position);
    setLoading(false);
  }

  if (!cached) {
    return (
      <Card className="text-center">
        <p className="text-sm text-ink-muted mb-3">
          Let the coach contrast your thesis, exit, price path & charges against your history with this setup.
        </p>
        <Button full onClick={generate} disabled={loading}>
          {loading ? 'Reading your history…' : '✦ Generate post-mortem'}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="border-brand/30">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-brand-soft">✦</span>
        <span className="text-sm font-semibold">Coach post-mortem</span>
      </div>
      <div className="space-y-3">
        {cached.body.map((para, i) => (
          <p key={i} className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: mdBold(para) }} />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <p className="text-[11px] text-ink-muted">Reflects your own data. Not investment advice.</p>
        <div className="flex gap-2">
          {(['up', 'down'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRating(r)}
              className={cx(
                'h-8 w-8 rounded-full border text-sm',
                rating === r ? 'bg-brand/20 border-brand' : 'border-line text-ink-muted'
              )}
            >
              {r === 'up' ? '👍' : '👎'}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

function mdBold(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}
