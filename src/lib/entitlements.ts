/** Tier gating (PRD §F7.1). Journaling + capture are free forever. */
import type { Tier } from '@/types';

export interface Entitlements {
  charges: boolean; // charges engine + true net P&L (CNC & MTF)
  mtfInterest: boolean;
  analytics: boolean; // deterministic analytics (F5.1)
  ai: boolean; // weekly digest + post-mortems
  imports: boolean; // CSV / contract-note reconciliation
  historyDays: number; // rolling window for free
  maxBrokers: number;
}

export function entitlements(tier: Tier): Entitlements {
  if (tier === 'pro') {
    return { charges: true, mtfInterest: true, analytics: true, ai: true, imports: true, historyDays: Infinity, maxBrokers: 2 };
  }
  if (tier === 'trial') {
    return { charges: true, mtfInterest: true, analytics: true, ai: true, imports: true, historyDays: Infinity, maxBrokers: 1 };
  }
  // free
  return { charges: false, mtfInterest: false, analytics: false, ai: false, imports: false, historyDays: 30, maxBrokers: 1 };
}
