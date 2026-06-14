/**
 * Console tradebook CSV import (PRD §F2.2.3) — reconciles & replaces inferred /
 * NEEDS_REVIEW events with exact fills. Mocked drag-drop + column mapping.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, cx } from '@/components/ui';

type Phase = 'drop' | 'mapping' | 'done';

export function Import() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('drop');

  return (
    <div className="pb-6">
      <button onClick={() => navigate(-1)} className="text-sm text-ink-muted mt-3">← Back</button>
      <h1 className="text-2xl font-bold mt-3">Import tradebook</h1>
      <p className="text-sm text-ink-muted mt-1">
        Zerodha only exposes today's trades. Upload your Console tradebook CSV and we'll replace every inferred
        trade with the exact fill — charges recompute automatically.
      </p>

      {phase === 'drop' && (
        <Card
          className="mt-6 border-dashed border-2 py-12 text-center cursor-pointer"
          onClick={() => setPhase('mapping')}
        >
          <p className="text-3xl">📄</p>
          <p className="font-semibold mt-2">Drop your tradebook.csv here</p>
          <p className="text-xs text-ink-muted mt-1">or tap to browse · column mapping is automatic for Console</p>
        </Card>
      )}

      {phase === 'mapping' && (
        <>
          <Card className="mt-6">
            <p className="text-sm font-semibold mb-3">tradebook_2026.csv · 142 rows detected</p>
            <div className="space-y-2 text-xs">
              {[
                ['symbol', 'Symbol'],
                ['trade_date', 'Date'],
                ['trade_type', 'Side'],
                ['quantity', 'Qty'],
                ['price', 'Price'],
                ['product', 'CNC / MTF'],
              ].map(([col, mapped]) => (
                <div key={col} className="flex items-center justify-between rounded-lg bg-canvas-raised px-3 py-2">
                  <span className="font-mono text-ink-muted">{col}</span>
                  <span className="text-ink-muted">→</span>
                  <span className="flex items-center gap-1">
                    {mapped} <span className="text-pos">✓</span>
                  </span>
                </div>
              ))}
            </div>
          </Card>
          <Card className="mt-3 bg-brand/5 border-brand/30">
            <p className="text-sm">
              We'll reconcile <strong>3 inferred trades</strong> and resolve the{' '}
              <Badge tone="warn">KOTAKBANK</Badge> ambiguity with exact fills.
            </p>
          </Card>
          <Button full className="mt-4" onClick={() => setPhase('done')}>
            Reconcile 142 fills
          </Button>
        </>
      )}

      {phase === 'done' && (
        <Card className="mt-6 text-center py-10">
          <div className="mx-auto h-14 w-14 rounded-full bg-pos/15 grid place-items-center text-pos text-2xl mb-3">
            ✓
          </div>
          <p className="font-bold text-lg">Reconciled</p>
          <p className="text-sm text-ink-muted mt-1">
            3 inferred trades replaced with exact fills · KOTAKBANK resolved · all charges recomputed.
          </p>
          <Badge tone="pos" className={cx('mt-3')}>Reconciled ✓</Badge>
          <Button full className="mt-5" onClick={() => navigate('/app/trades')}>
            Back to trades
          </Button>
        </Card>
      )}
    </div>
  );
}
