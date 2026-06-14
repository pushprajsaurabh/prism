/** Shared UI primitives — intentionally simple & neutral; restyle later. */
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

// ---------- Card ----------
export function Card({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cx(
        'rounded-2xl bg-canvas-card border border-line p-4',
        onClick && 'cursor-pointer active:scale-[0.99] transition',
        className
      )}
    >
      {children}
    </div>
  );
}

// ---------- Button ----------
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  full?: boolean;
  children: ReactNode;
};

export function Button({ variant = 'primary', full, className, children, ...rest }: ButtonProps) {
  const variants: Record<string, string> = {
    primary: 'bg-brand text-white hover:bg-brand-dim disabled:opacity-40',
    secondary: 'bg-canvas-raised text-ink-soft border border-line hover:border-brand-soft',
    ghost: 'text-ink-muted hover:text-ink-soft',
    danger: 'bg-neg/15 text-neg border border-neg/30 hover:bg-neg/25',
  };
  return (
    <button
      className={cx(
        'rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed',
        variants[variant],
        full && 'w-full',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

// ---------- Badge ----------
export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: 'neutral' | 'pos' | 'neg' | 'warn' | 'brand' | 'mtf';
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-canvas-raised text-ink-muted',
    pos: 'bg-pos/15 text-pos',
    neg: 'bg-neg/15 text-neg',
    warn: 'bg-warn/15 text-warn',
    brand: 'bg-brand/15 text-brand-soft',
    mtf: 'bg-warn/15 text-warn',
  };
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

// ---------- Section heading ----------
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3 mt-6">
      <h2 className="text-sm font-semibold text-ink-muted uppercase tracking-wider">{children}</h2>
      {action}
    </div>
  );
}

// ---------- Estimate affordance (the ≈ → methodology) ----------
export function EstimateTag({ onClick }: { onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      title="Estimated — tap for methodology"
      className="inline-flex items-center text-[11px] text-ink-muted hover:text-brand-soft align-middle"
    >
      ≈
    </button>
  );
}

// ---------- Modal / bottom sheet ----------
export function Sheet({
  open,
  onClose,
  children,
  title,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal>
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-md max-h-[88vh] overflow-y-auto no-scrollbar bg-canvas-card rounded-t-3xl border-t border-line p-5 pb-8 animate-[slideUp_.2s_ease]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        {title && <h3 className="text-lg font-bold mb-3">{title}</h3>}
        {children}
      </div>
    </div>
  );
}

// ---------- Progress dots ----------
export function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex gap-1.5 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cx('h-1.5 rounded-full transition-all', i === current ? 'w-6 bg-brand' : 'w-1.5 bg-line')}
        />
      ))}
    </div>
  );
}

// ---------- Pill toggle group ----------
export function PillGroup<T extends string>({
  options,
  value,
  onChange,
  multi,
}: {
  options: { value: T; label: string }[] | T[];
  /** loose string(s) so callers can pass `value ?? ''` without widening T */
  value: string | string[];
  onChange: (v: T) => void;
  multi?: boolean;
}) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const isActive = (v: T) => (multi ? (value as string[]).includes(v) : value === v);
  return (
    <div className="flex flex-wrap gap-2">
      {opts.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-full px-3 py-1.5 text-sm font-medium border transition',
            isActive(o.value)
              ? 'bg-brand/20 border-brand text-brand-soft'
              : 'bg-canvas-raised border-line text-ink-muted hover:border-brand-soft'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ---------- Stars (conviction) ----------
export function Stars({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={cx('text-2xl transition', n <= value ? 'text-brand' : 'text-line')}
        >
          ●
        </button>
      ))}
    </div>
  );
}
