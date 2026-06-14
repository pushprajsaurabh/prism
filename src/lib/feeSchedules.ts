/**
 * Versioned fee schedules (PRD §F4.1 + Appendix A, launch config v1).
 * Schedules are DATA, not code — a broker fee change is a config edit with an
 * effective date. Every computed charge records the rate + schedule version.
 */
import type { Broker, ProductType } from '@/types';

export interface FeeSchedule {
  broker: Broker;
  product: ProductType;
  version: string;
  effectiveFrom: string;
  brokerage: { pct?: number; cap?: number; flat?: number }; // pct as fraction
  stt: number; // buy & sell, fraction
  exchangeTxn: { NSE: number; BSE: number };
  sebi: number;
  stampDuty: number; // buy-side
  gst: number; // on (brokerage + exchangeTxn + sebi)
  dpCharge?: number; // per ISIN per sell day (CNC)
  // MTF
  mtfDailyRate?: number; // fraction/day on funded amount
  pledgeCharge?: number; // per ISIN per pledge + unpledge
}

export const FEE_SCHEDULES: Record<string, FeeSchedule> = {
  'zerodha-CNC': {
    broker: 'zerodha',
    product: 'CNC',
    version: 'ZRD-CNC-2026.06',
    effectiveFrom: '2026-06-01',
    brokerage: { flat: 0 },
    stt: 0.001,
    exchangeTxn: { NSE: 0.0000297, BSE: 0.0000375 },
    sebi: 0.000001,
    stampDuty: 0.00015,
    gst: 0.18,
    dpCharge: 13.5,
  },
  'zerodha-MTF': {
    broker: 'zerodha',
    product: 'MTF',
    version: 'ZRD-MTF-2026.06',
    effectiveFrom: '2026-06-01',
    brokerage: { pct: 0.003, cap: 20 },
    stt: 0.001,
    exchangeTxn: { NSE: 0.0000297, BSE: 0.0000375 },
    sebi: 0.000001,
    stampDuty: 0.00015,
    gst: 0.18,
    mtfDailyRate: 0.0004, // 0.04%/day from T+1, incl. weekends/holidays
    pledgeCharge: 15,
  },
  'dhan-CNC': {
    broker: 'dhan',
    product: 'CNC',
    version: 'DHN-CNC-2026.06',
    effectiveFrom: '2026-06-01',
    brokerage: { flat: 0 },
    stt: 0.001,
    exchangeTxn: { NSE: 0.0000297, BSE: 0.0000375 },
    sebi: 0.000001,
    stampDuty: 0.00015,
    gst: 0.18,
    dpCharge: 12.5,
  },
  'dhan-MTF': {
    broker: 'dhan',
    product: 'MTF',
    version: 'DHN-MTF-2026.06',
    effectiveFrom: '2026-06-01',
    brokerage: { pct: 0.0003, cap: 20 },
    stt: 0.001,
    exchangeTxn: { NSE: 0.0000297, BSE: 0.0000375 },
    sebi: 0.000001,
    stampDuty: 0.00015,
    gst: 0.18,
    mtfDailyRate: 0.000342, // ~0.0342%/day (~12.49% p.a.), slab-based — simplified
    pledgeCharge: 12,
  },
};

export function getFeeSchedule(broker: Broker, product: ProductType): FeeSchedule {
  return FEE_SCHEDULES[`${broker}-${product}`];
}
