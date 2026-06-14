/** Small field wrappers shared by the journal forms. */
import type { ReactNode } from 'react';
import { cx } from '@/components/ui';

export function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <label className="text-sm font-semibold">
          {label} {required && <span className="text-brand-soft">*</span>}
        </label>
        {hint && <span className="text-[11px] text-ink-muted">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function FreeText({
  value,
  onChange,
  placeholder,
  min = 80,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  min?: number;
}) {
  const ok = value.trim().length >= min;
  return (
    <div>
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-28 rounded-xl bg-canvas-raised border border-line p-3 text-sm resize-none focus:border-brand-soft outline-none"
        />
        <button
          type="button"
          title="Voice input (coming soon)"
          className="absolute bottom-3 right-3 h-8 w-8 rounded-full bg-canvas-card border border-line text-ink-muted text-sm"
        >
          🎤
        </button>
      </div>
      <p className={cx('text-[11px] mt-1', ok ? 'text-pos' : 'text-ink-muted')}>
        {value.trim().length}/{min} characters {ok ? '✓' : 'minimum'}
      </p>
    </div>
  );
}

export function NumberInput({
  value,
  onChange,
  placeholder,
  prefix = '₹',
}: {
  value: number | null | undefined;
  onChange: (v: number | null) => void;
  placeholder?: string;
  prefix?: string;
}) {
  return (
    <div className="flex items-center rounded-xl bg-canvas-raised border border-line px-3 focus-within:border-brand-soft">
      <span className="text-ink-muted text-sm">{prefix}</span>
      <input
        type="number"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        placeholder={placeholder}
        className="flex-1 bg-transparent py-3 px-2 text-sm tabular outline-none"
      />
    </div>
  );
}
