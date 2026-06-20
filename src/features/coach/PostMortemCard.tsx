/** AI Post-Mortem (PRD §F5.3) — on-demand, cached, rate-limited regeneration. */
import { useState } from 'react';
import { useStore } from '@/state/store';
import { Sparkles, ThumbsUp, ThumbsDown } from 'lucide-react';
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
          <Sparkles size={14} className="inline mr-1.5 -mt-0.5" />
          {loading ? 'Reading your history…' : 'Generate post-mortem'}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="border-brand/30">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={14} className="text-brand-soft" />
        <span className="text-sm font-semibold text-ink">Coach post-mortem</span>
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
                'h-8 w-8 rounded-full border grid place-items-center transition-all focus-ring',
                rating === r ? 'bg-brand/20 border-brand text-brand-soft' : 'border-line text-ink-muted hover:text-ink-soft'
              )}
            >
              {r === 'up'
                ? <ThumbsUp size={14} strokeWidth={1.75} />
                : <ThumbsDown size={14} strokeWidth={1.75} />
              }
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
