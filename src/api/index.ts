/**
 * Placeholder API layer.
 * Every function here returns a Promise and is a stand-in for a real backend
 * call. To wire the real API later, replace the bodies (or swap this module for
 * an HTTP client) — the rest of the app only depends on these signatures.
 *
 * NOTE: nothing here talks to a broker directly. In production these hit our
 * own backend, which holds the encrypted broker tokens (PRD §9 security).
 */
import {
  CLOSED_POSITIONS,
  DHAN_ACCOUNT,
  NEEDS_REVIEW,
  OPEN_POSITIONS,
  PENDING_EVENTS,
  WEEKLY_DIGEST,
  ZERODHA_ACCOUNT,
} from '@/data/fixtures';
import type {
  Broker,
  BrokerAccount,
  Position,
  PostMortem,
  TradeEvent,
  WeeklyDigest,
} from '@/types';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Broker auth (mocked) ----------

export async function connectBroker(broker: Broker): Promise<BrokerAccount> {
  // Real impl: Zerodha → Kite request_token exchange server-side;
  //            Dhan → validate pasted token via profile fetch.
  await delay(600);
  return broker === 'zerodha' ? { ...ZERODHA_ACCOUNT } : { ...DHAN_ACCOUNT };
}

export async function reloginZerodha(): Promise<BrokerAccount> {
  // Real impl: redirect → Kite login → request_token callback → access_token.
  await delay(900);
  return { ...ZERODHA_ACCOUNT, connectionHealth: 'connected', lastSyncedAt: new Date().toISOString() };
}

// ---------- Sync engine (mocked) ----------

export interface SyncResult {
  openPositions: Position[];
  closedPositions: Position[];
  pendingEvents: TradeEvent[];
  needsReview: TradeEvent[];
  syncedAt: string;
}

export async function runSync(opts: { firstSync?: boolean } = {}): Promise<SyncResult> {
  // Real impl: fetch tradebook(today) + positions + holdings (+ Dhan history),
  // ingest fills, derive trade events, build positions, FIFO lot match.
  await delay(opts.firstSync ? 1400 : 1000);
  return {
    openPositions: OPEN_POSITIONS,
    closedPositions: CLOSED_POSITIONS,
    pendingEvents: opts.firstSync ? [] : PENDING_EVENTS,
    needsReview: NEEDS_REVIEW,
    syncedAt: new Date().toISOString(),
  };
}

// ---------- Coaching (mocked LLM artifacts) ----------

export async function getWeeklyDigest(): Promise<WeeklyDigest> {
  await delay(500);
  return WEEKLY_DIGEST;
}

export async function generatePostMortem(position: Position): Promise<PostMortem> {
  // Real impl: template-constrained LLM call over thesis + reflection + price
  // path + charges + history with this strategy tag. Numbers come from the
  // deterministic engine; the LLM only narrates & questions (PRD §11).
  await delay(1200);
  return buildPostMortem(position);
}

function buildPostMortem(pos: Position): PostMortem {
  const won = (pos.exitPrice ?? pos.ltp) > pos.avgPrice;
  const body: string[] = [];

  if (pos.ideaSource === 'Social media') {
    body.push(
      `This is the 3rd trade you've sourced from social media that ended in the red. The thesis you wrote — "${truncate(pos.thesis)}" — doesn't describe an edge, it describes a crowd.`
    );
    body.push(
      `You tagged the entry *${(pos.emotions ?? []).join(', ')}* and rated plan adherence "${pos.planAdherence}". On your own data, social-media entries are 1 for 7 on true P&L. The pattern is not three coincidences.`
    );
    body.push(
      `One question to sit with: what would have to be true in a journal *before* you enter for you to call it analysis and not FOMO?`
    );
  } else if (won) {
    body.push(
      `You planned a ${pos.strategyTag} and you traded a ${pos.strategyTag}. Entry thesis: "${truncate(pos.thesis)}" — exit reason: "${pos.exitReason}". The plan and the outcome agree, which is rarer in your history than you'd think.`
    );
    body.push(
      `This is consistent with your better trades: tagged *${(pos.emotions ?? []).join(', ')}*, sourced from ${pos.ideaSource}, stop stated. Your "${pos.strategyTag}" setup remains one of your higher-expectancy tags.`
    );
    body.push(
      `One question: you exited on "${pos.exitReason}" — was that the plan, or did a good outcome arrive early and you took it? Worth knowing which.`
    );
  } else {
    body.push(
      `Entry thesis: "${truncate(pos.thesis)}". Exit reason: "${pos.exitReason}", self-rated "${pos.planAdherence}". The gap between the two is where the lesson lives.`
    );
    body.push(
      `You tagged this *${(pos.emotions ?? []).join(', ')}*. Across your history, that emotional cluster correlates with below-average true returns.`
    );
    body.push(`One question: would the version of you who wrote that thesis recognise the exit you took?`);
  }

  return {
    id: `pm-${pos.id}`,
    type: 'POST_MORTEM',
    positionId: pos.id,
    body,
    generatedAt: new Date().toISOString(),
  };
}

function truncate(s = '', n = 90): string {
  return s.length > n ? `${s.slice(0, n)}…` : s;
}

// ---------- Billing (mocked Razorpay) ----------

export async function createSubscription(plan: 'monthly' | 'annual'): Promise<{ ok: true; plan: 'monthly' | 'annual' }> {
  // Real impl: Razorpay UPI Autopay mandate / card; webhook confirms.
  await delay(1100);
  return { ok: true, plan };
}
