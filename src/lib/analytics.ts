/**
 * Deterministic analytics (PRD §F5.1) — no LLM. Computes portfolio aggregates,
 * by-strategy and by-idea-source performance, charges analytics, and the inputs
 * to the Discipline Score. All numbers come from the charges engine.
 */
import type { IdeaSource, Position } from '@/types';
import { computeCharges, computeTruePnl } from './charges';
import { computeDiscipline, type DisciplineInputs } from './discipline';

export interface PortfolioSummary {
  grossUnrealized: number;
  chargesOpen: number;
  trueUnrealized: number;
  mtfInterestAccrued: number;
  mtfInterestPerDay: number;
  openCount: number;
}

export function portfolioSummary(open: Position[]): PortfolioSummary {
  let gross = 0;
  let charges = 0;
  let truePnl = 0;
  let interest = 0;
  let perDay = 0;

  for (const p of open) {
    const b = computeCharges(p);
    const t = computeTruePnl(p, b);
    gross += t.gross;
    charges += t.charges;
    truePnl += t.truePnl;
    interest += b.interestAccrued ?? 0;
    perDay += b.interestPerDay ?? 0;
  }

  return {
    grossUnrealized: Math.round(gross),
    chargesOpen: Math.round(charges),
    trueUnrealized: Math.round(truePnl),
    mtfInterestAccrued: Math.round(interest),
    mtfInterestPerDay: Math.round(perDay * 100) / 100,
    openCount: open.length,
  };
}

export interface StrategyStat {
  tag: string;
  trades: number;
  wins: number;
  winRate: number;
  truePnl: number;
  avgHoldDays: number;
}

export function byStrategy(closed: Position[]): StrategyStat[] {
  const map = new Map<string, Position[]>();
  for (const p of closed) {
    const k = p.strategyTag ?? 'Other';
    map.set(k, [...(map.get(k) ?? []), p]);
  }
  const stats: StrategyStat[] = [];
  for (const [tag, list] of map) {
    let truePnl = 0;
    let wins = 0;
    let hold = 0;
    for (const p of list) {
      const t = computeTruePnl(p, computeCharges(p));
      truePnl += t.truePnl;
      if (t.truePnl > 0) wins++;
      hold += p.daysHeld;
    }
    stats.push({
      tag,
      trades: list.length,
      wins,
      winRate: Math.round((wins / list.length) * 100),
      truePnl: Math.round(truePnl),
      avgHoldDays: Math.round(hold / list.length),
    });
  }
  return stats.sort((a, b) => b.truePnl - a.truePnl);
}

export interface IdeaSourceStat {
  source: IdeaSource;
  trades: number;
  wins: number;
  winRate: number;
  truePnl: number;
}

export function byIdeaSource(closed: Position[]): IdeaSourceStat[] {
  const map = new Map<IdeaSource, Position[]>();
  for (const p of closed) {
    if (!p.ideaSource) continue;
    map.set(p.ideaSource, [...(map.get(p.ideaSource) ?? []), p]);
  }
  const stats: IdeaSourceStat[] = [];
  for (const [source, list] of map) {
    let truePnl = 0;
    let wins = 0;
    for (const p of list) {
      const t = computeTruePnl(p, computeCharges(p));
      truePnl += t.truePnl;
      if (t.truePnl > 0) wins++;
    }
    stats.push({
      source,
      trades: list.length,
      wins,
      winRate: Math.round((wins / list.length) * 100),
      truePnl: Math.round(truePnl),
    });
  }
  return stats.sort((a, b) => b.truePnl - a.truePnl);
}

export interface ChargeCategory {
  label: string;
  amount: number;
}

export function chargesByCategory(positions: Position[]): ChargeCategory[] {
  const buckets: Record<string, number> = {};
  for (const p of positions) {
    const b = computeCharges(p);
    for (const line of b.lines) {
      const key = line.key.replace(/-(BUY|SELL)$/, '');
      const label =
        key === 'mtf-interest'
          ? 'MTF interest'
          : key.startsWith('brokerage')
          ? 'Brokerage'
          : key === 'stt'
          ? 'STT'
          : key.startsWith('exch')
          ? 'Exchange txn'
          : key === 'sebi'
          ? 'SEBI fees'
          : key === 'stamp'
          ? 'Stamp duty'
          : key.startsWith('gst')
          ? 'GST'
          : key === 'dp'
          ? 'DP charges'
          : key === 'pledge' || key === 'unpledge'
          ? 'Pledge / unpledge'
          : 'Other';
      buckets[label] = (buckets[label] ?? 0) + line.amount;
    }
  }
  return Object.entries(buckets)
    .map(([label, amount]) => ({ label, amount: Math.round(amount) }))
    .sort((a, b) => b.amount - a.amount);
}

/** Discipline inputs derived from the closed-trade history (prototype heuristics). */
export function disciplineFromHistory(closed: Position[]) {
  const exits = closed.length || 1;
  const adhered = closed.filter((p) => p.planAdherence === 'followed' || p.planAdherence === 'deviated-better').length;
  const stopStated = closed.filter((p) => p.stopLoss != null || p.product === 'CNC').length;
  const mtf = closed.filter((p) => p.product === 'MTF');
  const carryOk = mtf.filter((p) => p.daysHeld <= 14).length;

  const inputs: DisciplineInputs = {
    journalTimeliness: 0.86,
    stopStatedRate: stopStated / exits,
    planAdherence: adhered / exits,
    lowEffortRate: 0.12,
    mtfCarryDiscipline: mtf.length ? carryOk / mtf.length : 1,
    journaledEvents: closed.length,
    previousTotal: 68,
  };
  return computeDiscipline(inputs);
}
