/**
 * Discipline Score (PRD Appendix C) — transparent, never a black box.
 * Score = 25·JournalTimeliness + 20·StopStatedRate + 25·PlanAdherence
 *       + 15·(1 − LowEffortRate) + 15·MTFCarryDiscipline
 *
 * In the prototype the component values are driven by mock data; the formula
 * is the real one so the breakdown UI is faithful.
 */
import type { DisciplineComponent, DisciplineScore } from '@/types';

export interface DisciplineInputs {
  journalTimeliness: number; // 0-1: journals ≤24h ÷ due
  stopStatedRate: number; // 0-1 (MTF weighted higher upstream)
  planAdherence: number; // 0-1
  lowEffortRate: number; // 0-1
  mtfCarryDiscipline: number; // 0-1
  journaledEvents: number; // for calibrating gate
  previousTotal?: number;
}

const WEIGHTS = {
  journalTimeliness: 25,
  stopStatedRate: 20,
  planAdherence: 25,
  lowEffort: 15,
  mtfCarryDiscipline: 15,
};

export function computeDiscipline(inputs: DisciplineInputs): DisciplineScore {
  const components: DisciplineComponent[] = [
    {
      key: 'timeliness',
      label: 'Journal timeliness',
      weight: WEIGHTS.journalTimeliness,
      value: inputs.journalTimeliness,
      note: 'Journals completed within 24h of detection',
    },
    {
      key: 'stop',
      label: 'Stop-loss stated',
      weight: WEIGHTS.stopStatedRate,
      value: inputs.stopStatedRate,
      note: 'Entries with a stop defined (MTF weighted higher)',
    },
    {
      key: 'adherence',
      label: 'Plan adherence',
      weight: WEIGHTS.planAdherence,
      value: inputs.planAdherence,
      note: 'Exits that followed plan or deviated better',
    },
    {
      key: 'effort',
      label: 'Journal effort',
      weight: WEIGHTS.lowEffort,
      value: 1 - inputs.lowEffortRate,
      note: 'Share of journals that were not low-effort',
    },
    {
      key: 'carry',
      label: 'MTF carry discipline',
      weight: WEIGHTS.mtfCarryDiscipline,
      value: inputs.mtfCarryDiscipline,
      note: 'Interest not paid beyond your stated max-carry',
    },
  ];

  const total = Math.round(components.reduce((s, c) => s + c.weight * c.value, 0));
  const calibrating = inputs.journaledEvents < 5;

  return {
    total,
    delta: inputs.previousTotal !== undefined ? total - inputs.previousTotal : 0,
    calibrating,
    components,
  };
}
