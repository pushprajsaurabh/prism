/**
 * Prism domain model — mirrors the conceptual data model in PRD §10.
 * Event-sourced core: fills + fee schedules are facts; positions, P&L and
 * charges are derived (see lib/charges.ts). These types are intentionally
 * production-shaped so the prototype can grow into the real app.
 */

export type Broker = 'zerodha' | 'dhan';
export type Exchange = 'NSE' | 'BSE';
export type ProductType = 'CNC' | 'MTF';
export type Side = 'BUY' | 'SELL';
export type FillSource = 'API' | 'CSV' | 'INFERRED';

export type ConnectionHealth = 'connected' | 'relogin_needed' | 'error' | 'stale';

export interface BrokerAccount {
  id: string;
  broker: Broker;
  label: string;
  clientId: string;
  connectionHealth: ConnectionHealth;
  lastSyncedAt: string | null; // ISO
  tokenExpiresAt?: string | null; // Dhan long-lived token
}

export interface Fill {
  id: string;
  brokerTradeId: string;
  accountId: string;
  ts: string; // ISO
  symbol: string;
  exchange: Exchange;
  product: ProductType;
  qty: number;
  price: number;
  side: Side;
  source: FillSource;
}

export type TradeEventType =
  | 'ENTRY_NEW'
  | 'ENTRY_ADD'
  | 'EXIT_PARTIAL'
  | 'EXIT_FULL'
  | 'CONVERT_MTF_TO_CNC'
  | 'CONVERT_CNC_TO_MTF';

export type JournalStatus = 'pending' | 'completed' | 'deferred' | 'skipped';

export interface TradeEvent {
  id: string;
  accountId: string;
  type: TradeEventType;
  symbol: string;
  exchange: Exchange;
  product: ProductType;
  direction: Side;
  day: string; // ISO date
  qty: number;
  price: number; // estimated if inferred
  positionId: string;
  journalRequired: boolean;
  journalStatus: JournalStatus;
  journalId?: string;
  inferred?: boolean; // holdings-diff inferred (Zerodha gap)
  retrospective?: boolean; // backfilled / pre-Prism
  needsReview?: boolean; // ambiguous diff — NEEDS_REVIEW queue
  deferredUntil?: string | null; // ISO; set when user defers once
  manual?: boolean; // user-entered fill (no broker sync) — journaled inline, never blocks
}

// ---------- Journaling ----------

export type TimeHorizon = '<1w' | '1-4w' | '1-3m' | '>3m';
export type PlanAdherence = 'followed' | 'deviated-better' | 'deviated-worse';
export type RetakeAnswer = 'yes' | 'no' | 'modified';

export type EmotionTag =
  | 'Calm'
  | 'Confident'
  | 'FOMO'
  | 'Anxious'
  | 'Revenge'
  | 'Bored'
  | 'Greedy'
  | 'Fearful'
  | 'Rushed'
  | 'Hopeful';

export type IdeaSource =
  | 'Own analysis'
  | 'Screener'
  | 'News'
  | 'Social media'
  | 'Friend/colleague'
  | 'Paid advisory'
  | 'Broker app discovery';

export type ExitReason =
  | 'Target hit'
  | 'Stop hit'
  | 'Thesis invalidated'
  | 'Better opportunity'
  | 'Needed funds'
  | 'Fear/discomfort'
  | 'Time stop'
  | 'Margin pressure (MTF)'
  | 'Broker square-off';

export type MtfReason =
  | 'capital efficiency'
  | 'conviction sizing'
  | 'short-term leverage'
  | 'only option';

export interface JournalAmendment {
  ts: string;
  text: string;
}

export interface JournalEntry {
  id: string;
  eventId: string;
  kind: 'entry' | 'exit';
  createdAt: string;
  durationSeconds: number;
  lowEffort?: boolean;
  retrospective?: boolean;
  amendments: JournalAmendment[];

  // Entry fields
  strategyTag?: string;
  thesis?: string;
  horizon?: TimeHorizon;
  targetPrice?: number | null;
  stopLoss?: number | null;
  conviction?: number; // 1-5
  emotions?: EmotionTag[];
  ideaSource?: IdeaSource;
  mtfReason?: MtfReason;
  maxCarry?: string | null; // days or ₹ note

  // Exit fields
  exitReason?: ExitReason;
  reflection?: string;
  planAdherence?: PlanAdherence;
  retake?: RetakeAnswer;
}

// ---------- Positions & charges ----------

export interface Lot {
  id: string;
  qty: number;
  entryPrice: number;
  entryDate: string;
}

export interface ChargeLine {
  key: string;
  label: string;
  amount: number;
  rate?: string;
  estimated: boolean;
}

export interface ChargeBreakdown {
  lines: ChargeLine[];
  total: number;
  // MTF specifics
  interestAccrued?: number;
  interestPerDay?: number;
  fundedAmount?: number;
  projectedExitCharges?: number;
  reconciled?: boolean;
}

export type PositionStatus = 'open' | 'closed';

export interface Position {
  id: string;
  accountId: string;
  broker: Broker;
  symbol: string;
  name: string;
  exchange: Exchange;
  product: ProductType;
  status: PositionStatus;
  qty: number;
  avgPrice: number;
  ltp: number; // last traded price
  openedAt: string;
  closedAt?: string;
  exitPrice?: number;
  lots: Lot[];
  marginContributed?: number; // MTF: user's own margin; funded = cost - this
  daysHeld: number;
  manual?: boolean; // created via manual entry rather than broker sync
  // For closed positions
  realizedGross?: number;
  // linkage / journal summary (denormalised onto position for analytics & post-mortem)
  strategyTag?: string;
  thesis?: string;
  targetPrice?: number | null;
  stopLoss?: number | null;
  horizon?: TimeHorizon;
  ideaSource?: IdeaSource;
  emotions?: EmotionTag[];
  exitReason?: ExitReason;
  reflection?: string;
  planAdherence?: PlanAdherence;
  retake?: RetakeAnswer;
  conviction?: number;
}

// ---------- Coaching ----------

export type CoachArtifactType = 'WEEKLY_DIGEST' | 'POST_MORTEM' | 'PATTERN_CARD';

export interface WeeklyDigest {
  id: string;
  type: 'WEEKLY_DIGEST';
  weekLabel: string;
  patterns: string[];
  disciplineNote: string;
  disciplineScore: number;
  disciplineDelta: number;
  oneQuestion: string;
}

export interface PostMortem {
  id: string;
  type: 'POST_MORTEM';
  positionId: string;
  body: string[];
  generatedAt: string;
}

// ---------- Subscription / trial ----------

export type Tier = 'trial' | 'free' | 'pro';

export interface Subscription {
  tier: Tier;
  trialStartedAt: string | null; // first successful sync
  trialDay: number; // simulated day in trial (0-based)
  trialLengthDays: number;
  plan?: 'monthly' | 'annual';
}

// ---------- User profile ----------

export type ExperienceBand = '<1y' | '1-3y' | '3-5y' | '5y+';

export interface UserProfile {
  name: string;
  experience: ExperienceBand | null;
  usesCnc: boolean;
  usesMtf: boolean;
  brokers: Broker[];
}

// ---------- Discipline score ----------

export interface DisciplineComponent {
  key: string;
  label: string;
  weight: number;
  value: number; // 0-1
  note: string;
}

export interface DisciplineScore {
  total: number; // 0-100
  delta: number;
  calibrating: boolean;
  components: DisciplineComponent[];
}
