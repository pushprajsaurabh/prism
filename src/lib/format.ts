/** Formatting helpers — INR, dates, etc. */

export function inr(n: number, opts: { sign?: boolean; decimals?: number } = {}): string {
  const { sign = false, decimals = 0 } = opts;
  const abs = Math.abs(n);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const prefix = n < 0 ? '−' : sign ? '+' : '';
  return `${prefix}₹${formatted}`;
}

export function inrShort(n: number): string {
  const abs = Math.abs(n);
  const prefix = n < 0 ? '−₹' : '₹';
  if (abs >= 10000000) return `${prefix}${(abs / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `${prefix}${(abs / 100000).toFixed(2)}L`;
  if (abs >= 1000) return `${prefix}${(abs / 1000).toFixed(1)}k`;
  return `${prefix}${abs.toFixed(0)}`;
}

export function pct(n: number, decimals = 1): string {
  return `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(decimals)}%`;
}

export function relativeDay(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function pnlColor(n: number): string {
  return n > 0 ? 'text-pos' : n < 0 ? 'text-neg' : 'text-ink-muted';
}
