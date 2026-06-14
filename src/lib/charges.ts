/**
 * Charges engine (PRD §F4) — the differentiator.
 * Computes itemized, scrip-level all-in charges including the crown jewel:
 * MTF interest accrued per day, attributed to the position. Produces the
 * rising breakeven price that brokers never show.
 *
 * Everything here is deterministic; in the real app the LLM never computes
 * these numbers (PRD §11 determinism boundary).
 */
import type { ChargeBreakdown, ChargeLine, Position } from '@/types';
import { getFeeSchedule } from './feeSchedules';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Entry-leg statutory + brokerage charges for a given turnover.
 */
function legCharges(
  schedule: ReturnType<typeof getFeeSchedule>,
  turnover: number,
  side: 'BUY' | 'SELL'
): ChargeLine[] {
  const lines: ChargeLine[] = [];

  // Brokerage
  let brokerage = 0;
  if (schedule.brokerage.flat !== undefined) brokerage = schedule.brokerage.flat;
  else if (schedule.brokerage.pct !== undefined) {
    brokerage = Math.min(turnover * schedule.brokerage.pct, schedule.brokerage.cap ?? Infinity);
  }
  if (brokerage > 0) {
    lines.push({
      key: `brokerage-${side}`,
      label: `Brokerage (${side})`,
      amount: round2(brokerage),
      rate: schedule.brokerage.pct
        ? `${(schedule.brokerage.pct * 100).toFixed(2)}% · cap ₹${schedule.brokerage.cap}`
        : '₹0',
      estimated: true,
    });
  }

  // STT (delivery rate both legs)
  const stt = turnover * schedule.stt;
  lines.push({
    key: `stt-${side}`,
    label: `STT (${side})`,
    amount: round2(stt),
    rate: `${(schedule.stt * 100).toFixed(2)}%`,
    estimated: true,
  });

  // Exchange txn (assume NSE for the prototype)
  const exch = turnover * schedule.exchangeTxn.NSE;
  lines.push({
    key: `exch-${side}`,
    label: `Exchange txn (${side})`,
    amount: round2(exch),
    rate: `${(schedule.exchangeTxn.NSE * 100).toFixed(4)}%`,
    estimated: true,
  });

  // SEBI
  const sebi = turnover * schedule.sebi;
  lines.push({
    key: `sebi-${side}`,
    label: `SEBI fees (${side})`,
    amount: round2(sebi),
    rate: `${(schedule.sebi * 100).toFixed(4)}%`,
    estimated: true,
  });

  // Stamp duty (buy-side only)
  if (side === 'BUY') {
    const stamp = turnover * schedule.stampDuty;
    lines.push({
      key: 'stamp',
      label: 'Stamp duty (buy)',
      amount: round2(stamp),
      rate: `${(schedule.stampDuty * 100).toFixed(3)}%`,
      estimated: true,
    });
  }

  // GST on (brokerage + exch + sebi)
  const gst = (brokerage + exch + sebi) * schedule.gst;
  if (gst > 0) {
    lines.push({
      key: `gst-${side}`,
      label: `GST (${side})`,
      amount: round2(gst),
      rate: `${(schedule.gst * 100).toFixed(0)}%`,
      estimated: true,
    });
  }

  return lines;
}

/**
 * Compute the full charge breakdown for a position.
 * For open positions: entry charges + accrued MTF interest + projected exit charges.
 * For closed positions: entry + exit charges + total interest accrued over hold.
 */
export function computeCharges(pos: Position): ChargeBreakdown {
  const schedule = getFeeSchedule(pos.broker, pos.product);
  const entryTurnover = pos.qty * pos.avgPrice;

  const lines: ChargeLine[] = [];

  // Entry leg
  lines.push(...legCharges(schedule, entryTurnover, 'BUY'));

  // Exit leg — actual (closed) or projected (open)
  const exitPrice = pos.status === 'closed' ? pos.exitPrice ?? pos.ltp : pos.ltp;
  const exitTurnover = pos.qty * exitPrice;
  const exitLines = legCharges(schedule, exitTurnover, 'SELL');
  const projectedExitTotal = exitLines.reduce((s, l) => s + l.amount, 0);

  if (pos.status === 'closed') {
    lines.push(...exitLines);
  }

  // DP charge (CNC sell day)
  if (schedule.dpCharge && pos.product === 'CNC') {
    const dp = schedule.dpCharge * (1 + schedule.gst);
    if (pos.status === 'closed') {
      lines.push({
        key: 'dp',
        label: 'DP charge (sell)',
        amount: round2(dp),
        rate: `₹${schedule.dpCharge} + GST / ISIN`,
        estimated: true,
      });
    }
  }

  // Pledge / unpledge (MTF)
  if (schedule.pledgeCharge && pos.product === 'MTF') {
    // pledge on entry always; unpledge on exit (closed) or projected
    const pledge = schedule.pledgeCharge * (1 + schedule.gst);
    lines.push({
      key: 'pledge',
      label: 'Pledge charge (entry)',
      amount: round2(pledge),
      rate: `₹${schedule.pledgeCharge} + GST / ISIN`,
      estimated: true,
    });
    if (pos.status === 'closed') {
      lines.push({
        key: 'unpledge',
        label: 'Unpledge charge (exit)',
        amount: round2(pledge),
        rate: `₹${schedule.pledgeCharge} + GST / ISIN`,
        estimated: true,
      });
    }
  }

  // MTF interest — scrip-level accrual (the crown jewel)
  let interestAccrued: number | undefined;
  let interestPerDay: number | undefined;
  let fundedAmount: number | undefined;

  if (pos.product === 'MTF' && schedule.mtfDailyRate) {
    const cost = pos.qty * pos.avgPrice;
    const margin = pos.marginContributed ?? cost * 0.25; // fallback: 25% prescribed margin
    fundedAmount = Math.max(0, cost - margin);
    interestPerDay = round2(fundedAmount * schedule.mtfDailyRate);
    interestAccrued = round2(interestPerDay * pos.daysHeld);
    lines.push({
      key: 'mtf-interest',
      label: 'MTF interest (accrued)',
      amount: interestAccrued,
      rate: `${(schedule.mtfDailyRate * 100).toFixed(3)}%/day · ₹${interestPerDay}/day`,
      estimated: true,
    });
  }

  const total = round2(lines.reduce((s, l) => s + l.amount, 0));

  const breakdown: ChargeBreakdown = {
    lines,
    total,
    interestAccrued,
    interestPerDay,
    fundedAmount,
    reconciled: false,
  };

  if (pos.status === 'open') {
    breakdown.projectedExitCharges = round2(projectedExitTotal);
  }

  return breakdown;
}

export interface TruePnl {
  gross: number;
  charges: number;
  /** for open MTF: includes accrued interest + entry charges + projected exit */
  truePnl: number;
  breakeven: number;
  /** ₹/day the breakeven rises (MTF only) */
  breakevenDrift?: number;
  chargesPctOfGross?: number;
}

/**
 * True P&L + rising breakeven (PRD §F4.4 / J1 aha card).
 */
export function computeTruePnl(pos: Position, breakdown: ChargeBreakdown): TruePnl {
  const exitPrice = pos.status === 'closed' ? pos.exitPrice ?? pos.ltp : pos.ltp;
  const gross = (exitPrice - pos.avgPrice) * pos.qty;

  // For open positions, true P&L nets accrued + projected exit charges.
  const projectedExit = breakdown.projectedExitCharges ?? 0;
  const charges = pos.status === 'open' ? breakdown.total + projectedExit : breakdown.total;
  const truePnl = round2(gross - charges);

  // Breakeven: price at which gross exactly covers all charges.
  // (avgPrice*qty + charges) / qty  ≈ price needed to net zero.
  const breakeven = round2((pos.avgPrice * pos.qty + charges) / pos.qty);

  const result: TruePnl = {
    gross: round2(gross),
    charges: round2(charges),
    truePnl,
    breakeven,
  };

  if (pos.product === 'MTF' && breakdown.interestPerDay) {
    result.breakevenDrift = round2(breakdown.interestPerDay / pos.qty);
  }

  if (pos.status === 'closed' && gross !== 0) {
    result.chargesPctOfGross = round2((charges / Math.abs(gross)) * 100);
  }

  return result;
}
