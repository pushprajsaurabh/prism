/** Shared UI primitives — premium dark design system for Prism. */
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

// ---------- Card ----------
export function Card({
  children,
  className,
  onClick,
  accent,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  accent?: 'brand' | 'pos' | 'neg' | 'warn';
}) {
  const accentBorder: Record<string, string> = {
    brand: 'border-brand/25 bg-brand/[0.03]',
    pos: 'border-pos/25 bg-pos/[0.03]',
    neg: 'border-neg/25 bg-neg/[0.03]',
    warn: 'border-warn/25 bg-warn/[0.04]',
  };
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
      className={cx(
        'rounded-2xl bg-canvas-card border p-4',
        accent ? accentBorder[accent] : 'border-line',
        onClick && 'cursor-pointer active:scale-[0.975] transition-transform duration-100 focus-ring',
        'shadow-card',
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
  size?: 'sm' | 'md';
  children: ReactNode;
};

export function Button({ variant = 'primary', full, size = 'md', className, children, ...rest }: ButtonProps) {
  const variants: Record<string, string> = {
    primary: 'bg-brand text-white hover:bg-brand-dim active:bg-brand-dim disabled:opacity-40 shadow-glow',
    secondary: 'bg-canvas-elevated text-ink-soft border border-line hover:border-brand/40 active:bg-canvas-raised',
    ghost: 'text-ink-muted hover:text-ink-soft active:text-ink',
    danger: 'bg-neg-muted text-neg border border-neg/30 hover:bg-neg/20 active:bg-neg/25',
  };
  const sizes: Record<string, string> = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-3 text-sm',
  };
  return (
    <button
      className={cx(
        'rounded-xl font-semibold transition-all duration-150 disabled:cursor-not-allowed focus-ring',
        'active:scale-[0.975]',
        variants[variant],
        sizes[size],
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
    neutral: 'bg-canvas-elevated text-ink-muted border-line border',
    pos: 'bg-pos-muted text-pos border border-pos/20',
    neg: 'bg-neg-muted text-neg border border-neg/20',
    warn: 'bg-warn-muted text-warn border border-warn/20',
    brand: 'bg-brand-glow text-brand-soft border border-brand/20',
    mtf: 'bg-warn-muted text-warn border border-warn/20',
  };
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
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
      <h2 className="text-[11px] font-semibold text-ink-muted uppercase tracking-widest">{children}</h2>
      {action}
    </div>
  );
}

// ---------- Estimate affordance ----------
export function EstimateTag({ onClick }: { onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      title="Estimated — tap for methodology"
      className="inline-flex items-center text-[11px] text-ink-muted hover:text-brand-soft align-middle focus-ring rounded"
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
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar bg-canvas-card rounded-t-3xl border-t border-x border-line/60 p-5 pb-8 animate-slideUp shadow-card">
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-line" />
        {title && <h3 className="text-lg font-bold mb-4">{title}</h3>}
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
          className={cx(
            'h-1 rounded-full transition-all duration-300',
            i === current ? 'w-8 bg-brand' : i < current ? 'w-2 bg-brand/40' : 'w-2 bg-line'
          )}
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
            'rounded-full px-3.5 py-2 text-sm font-medium border transition-all duration-150 focus-ring',
            isActive(o.value)
              ? 'bg-brand/15 border-brand/50 text-brand-soft'
              : 'bg-canvas-elevated border-line text-ink-muted hover:border-brand/30 hover:text-ink-soft'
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
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={cx(
            'w-8 h-8 rounded-lg flex items-center justify-center text-lg transition-all duration-150 focus-ring',
            n <= value
              ? 'bg-brand/20 text-brand-soft scale-110'
              : 'bg-canvas-elevated text-ink-subtle hover:text-ink-muted'
          )}
        >
          ●
        </button>
      ))}
    </div>
  );
}

// ---------- Section divider ----------
export function Divider({ className }: { className?: string }) {
  return <div className={cx('h-px bg-line', className)} />;
}

// ---------- Stat row (label + value) ----------
export function StatRow({
  label,
  value,
  valueClass,
  sub,
}: {
  label: string;
  value: string;
  valueClass?: string;
  sub?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div>
        <span className="text-sm text-ink-muted">{label}</span>
        {sub && <p className="text-[11px] text-ink-subtle mt-0.5">{sub}</p>}
      </div>
      <span className={cx('tabular text-sm font-semibold', valueClass)}>{value}</span>
    </div>
  );
}
