/**
 * Central app store for the prototype.
 * Holds the simulated domain state (profile, brokers, positions, journal queue,
 * subscription/trial) and the actions that move the user through the journeys.
 *
 * Persisted to localStorage so refreshes survive; `reset()` re-arms onboarding
 * for demoing. In production this becomes server state + react-query/SWR.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  connectBroker,
  generatePostMortem,
  reloginZerodha,
  runSync,
} from '@/api';
import { OPEN_POSITIONS, CLOSED_POSITIONS, SEED_PROFILE } from '@/data/fixtures';
import type {
  Broker,
  BrokerAccount,
  Exchange,
  ExperienceBand,
  JournalEntry,
  Lot,
  Position,
  PostMortem,
  ProductType,
  Subscription,
  Tier,
  TradeEvent,
  UserProfile,
} from '@/types';

export type OnboardingStage =
  | 'welcome'
  | 'profile'
  | 'connect'
  | 'syncing'
  | 'aha'
  | 'retro'
  | 'done';

export interface ManualBuyInput {
  symbol: string;
  name?: string;
  exchange: Exchange;
  product: ProductType;
  qty: number;
  price: number;
  date: string; // yyyy-mm-dd
}

export interface ManualSellInput {
  positionId: string;
  qty: number;
  price: number;
  date: string; // yyyy-mm-dd
}

/** Trades missing the "why" — surfaced via the lightweight thesis nudge (non-blocking). */
export interface ThesisGap {
  open: Position[]; // open positions with no entry thesis
  closed: Position[]; // closed positions with no exit reflection
  all: Position[];
  count: number;
}

let _seq = 0;
function uid(prefix: string): string {
  _seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${_seq.toString(36)}`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function toIso(date: string): string {
  // date is yyyy-mm-dd; anchor to mid-day so day math is stable
  const d = new Date(`${date}T10:00:00`);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

function daysSince(iso: string): number {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86400000));
}

/** Manual users have no broker sync, so the trial clock starts on their first logged trade. */
function startTrialIfNeeded(sub: Subscription, whenIso: string): Subscription {
  if (sub.tier !== 'trial' || sub.trialStartedAt) return sub;
  return { ...sub, trialStartedAt: whenIso };
}

const hasThesis = (p: Position) => !!p.thesis && p.thesis.trim().length >= 10;
const hasReflection = (p: Position) => !!p.reflection && p.reflection.trim().length >= 10;

interface PersistedState {
  profile: UserProfile;
  onboardingStage: OnboardingStage;
  onboardingComplete: boolean;
  brokers: BrokerAccount[];
  openPositions: Position[];
  closedPositions: Position[];
  pendingEvents: TradeEvent[];
  needsReview: TradeEvent[];
  journals: Record<string, JournalEntry>; // by eventId
  subscription: Subscription;
  lastSyncedAt: string | null;
  postMortems: Record<string, PostMortem>; // by positionId
}

interface StoreValue extends PersistedState {
  // onboarding
  setProfileField: (patch: Partial<UserProfile>) => void;
  setExperience: (e: ExperienceBand) => void;
  setOnboardingStage: (s: OnboardingStage) => void;
  connect: (broker: Broker) => Promise<void>;
  firstSync: () => Promise<void>;
  finishOnboarding: () => void;
  // manual trade entry
  addManualBuy: (input: ManualBuyInput) => string; // returns eventId to journal
  addManualSell: (input: ManualSellInput) => string;
  skipEvent: (eventId: string) => void;
  saveQuickThesis: (positionId: string, patch: Partial<Position>) => void;
  // return loop
  relogin: () => Promise<void>;
  forceRelogin: () => void;
  sync: () => Promise<{ found: number }>;
  completeJournal: (eventId: string, entry: Partial<JournalEntry>) => void;
  deferEvent: (eventId: string) => void;
  confirmInferredPrice: (eventId: string, price: number) => void;
  // coaching
  fetchPostMortem: (pos: Position) => Promise<PostMortem>;
  // billing / trial controls (also used by the demo scrubber)
  setTrialDay: (day: number) => void;
  setTier: (tier: Tier) => void;
  upgrade: (plan: 'monthly' | 'annual') => void;
  // misc
  isSyncing: boolean;
  reset: () => void;
  // derived
  pendingGateEvents: TradeEvent[];
  allPositions: Position[];
  hasBroker: boolean;
  thesisGap: ThesisGap;
}

const STORAGE_KEY = 'prism-proto-v1';

function defaultState(): PersistedState {
  return {
    profile: { ...SEED_PROFILE },
    onboardingStage: 'welcome',
    onboardingComplete: false,
    brokers: [],
    openPositions: [],
    closedPositions: [],
    pendingEvents: [],
    needsReview: [],
    journals: {},
    subscription: {
      tier: 'trial',
      trialStartedAt: null,
      trialDay: 1,
      trialLengthDays: 14,
    },
    lastSyncedAt: null,
    postMortems: {},
  };
}

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return defaultState();
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(load);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const patch = useCallback((p: Partial<PersistedState>) => {
    setState((s) => ({ ...s, ...p }));
  }, []);

  // ---------- onboarding ----------
  const setProfileField = useCallback((p: Partial<UserProfile>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...p } }));
  }, []);

  const setExperience = useCallback((e: ExperienceBand) => {
    setState((s) => ({ ...s, profile: { ...s.profile, experience: e } }));
  }, []);

  const setOnboardingStage = useCallback((stage: OnboardingStage) => {
    patch({ onboardingStage: stage });
  }, [patch]);

  const connect = useCallback(async (broker: Broker) => {
    const account = await connectBroker(broker);
    setState((s) => ({
      ...s,
      brokers: [...s.brokers.filter((b) => b.broker !== broker), account],
      profile: {
        ...s.profile,
        brokers: Array.from(new Set([...s.profile.brokers, broker])),
      },
    }));
  }, []);

  const firstSync = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await runSync({ firstSync: true });
      setState((s) => ({
        ...s,
        // keep anything the user already logged manually, then add broker holdings
        openPositions: [...s.openPositions.filter((p) => p.manual), ...res.openPositions],
        closedPositions: [...s.closedPositions.filter((p) => p.manual), ...res.closedPositions],
        pendingEvents: s.pendingEvents.filter((e) => e.manual),
        needsReview: [],
        lastSyncedAt: res.syncedAt,
        subscription: {
          ...s.subscription,
          tier: 'trial',
          trialStartedAt: res.syncedAt,
        },
      }));
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const finishOnboarding = useCallback(() => {
    patch({ onboardingComplete: true, onboardingStage: 'done' });
  }, [patch]);

  // ---------- manual trade entry ----------
  // Hand-authored fills become the same TradeEvents the sync engine would emit,
  // so they flow through the journal + charges engine identically. They carry
  // `manual: true` so they journal inline and never trigger the blocking gate.
  const addManualBuy = useCallback((input: ManualBuyInput): string => {
    const eventId = uid('evt');
    const posId = uid('pos');
    const lotId = uid('lot');
    const dayIso = toIso(input.date);
    setState((s) => {
      const accountId = s.brokers[0]?.id ?? 'manual';
      const broker: Broker = s.brokers[0]?.broker ?? 'zerodha';
      const existing = s.openPositions.find(
        (p) => p.symbol === input.symbol && p.product === input.product
      );
      const lot: Lot = { id: lotId, qty: input.qty, entryPrice: input.price, entryDate: dayIso };

      if (existing) {
        const newQty = existing.qty + input.qty;
        const newAvg = round2((existing.qty * existing.avgPrice + input.qty * input.price) / newQty);
        const addedMargin = input.qty * input.price * 0.25;
        const updated: Position = {
          ...existing,
          qty: newQty,
          avgPrice: newAvg,
          ltp: input.price,
          lots: [...existing.lots, lot],
          marginContributed:
            existing.product === 'MTF'
              ? round2((existing.marginContributed ?? existing.qty * existing.avgPrice * 0.25) + addedMargin)
              : existing.marginContributed,
        };
        const event: TradeEvent = {
          id: eventId,
          accountId,
          type: 'ENTRY_ADD',
          symbol: input.symbol,
          exchange: input.exchange,
          product: input.product,
          direction: 'BUY',
          day: dayIso,
          qty: input.qty,
          price: input.price,
          positionId: existing.id,
          journalRequired: true,
          journalStatus: 'pending',
          manual: true,
        };
        return {
          ...s,
          openPositions: s.openPositions.map((p) => (p.id === existing.id ? updated : p)),
          pendingEvents: [...s.pendingEvents, event],
          subscription: startTrialIfNeeded(s.subscription, dayIso),
        };
      }

      const newPos: Position = {
        id: posId,
        accountId,
        broker,
        symbol: input.symbol,
        name: input.name || input.symbol,
        exchange: input.exchange,
        product: input.product,
        status: 'open',
        qty: input.qty,
        avgPrice: input.price,
        ltp: input.price,
        openedAt: dayIso,
        lots: [lot],
        daysHeld: daysSince(dayIso),
        manual: true,
        marginContributed: input.product === 'MTF' ? round2(input.qty * input.price * 0.25) : undefined,
      };
      const event: TradeEvent = {
        id: eventId,
        accountId,
        type: 'ENTRY_NEW',
        symbol: input.symbol,
        exchange: input.exchange,
        product: input.product,
        direction: 'BUY',
        day: dayIso,
        qty: input.qty,
        price: input.price,
        positionId: posId,
        journalRequired: true,
        journalStatus: 'pending',
        manual: true,
      };
      return {
        ...s,
        openPositions: [newPos, ...s.openPositions],
        pendingEvents: [...s.pendingEvents, event],
        subscription: startTrialIfNeeded(s.subscription, dayIso),
      };
    });
    return eventId;
  }, []);

  const addManualSell = useCallback((input: ManualSellInput): string => {
    const eventId = uid('evt');
    const sliceId = uid('pos');
    const dayIso = toIso(input.date);
    setState((s) => {
      const pos = s.openPositions.find((p) => p.id === input.positionId);
      if (!pos) return s;
      const sellQty = Math.min(input.qty, pos.qty);
      const full = sellQty >= pos.qty;
      const realizedGross = round2((input.price - pos.avgPrice) * sellQty);

      if (full) {
        const closed: Position = {
          ...pos,
          status: 'closed',
          qty: sellQty,
          exitPrice: input.price,
          closedAt: dayIso,
          realizedGross,
        };
        const event: TradeEvent = {
          id: eventId,
          accountId: pos.accountId,
          type: 'EXIT_FULL',
          symbol: pos.symbol,
          exchange: pos.exchange,
          product: pos.product,
          direction: 'SELL',
          day: dayIso,
          qty: sellQty,
          price: input.price,
          positionId: pos.id,
          journalRequired: true,
          journalStatus: 'pending',
          manual: true,
        };
        return {
          ...s,
          openPositions: s.openPositions.filter((p) => p.id !== pos.id),
          closedPositions: [closed, ...s.closedPositions],
          pendingEvents: [...s.pendingEvents, event],
        };
      }

      // Partial: the sold slice becomes a closed position (carries the entry context);
      // the remainder stays open with reduced qty.
      const remaining: Position = {
        ...pos,
        qty: pos.qty - sellQty,
        marginContributed:
          pos.product === 'MTF'
            ? round2((pos.marginContributed ?? pos.qty * pos.avgPrice * 0.25) * ((pos.qty - sellQty) / pos.qty))
            : pos.marginContributed,
      };
      const slice: Position = {
        ...pos,
        id: sliceId,
        status: 'closed',
        qty: sellQty,
        exitPrice: input.price,
        closedAt: dayIso,
        realizedGross,
        marginContributed:
          pos.product === 'MTF'
            ? round2((pos.marginContributed ?? pos.qty * pos.avgPrice * 0.25) * (sellQty / pos.qty))
            : pos.marginContributed,
      };
      const event: TradeEvent = {
        id: eventId,
        accountId: pos.accountId,
        type: 'EXIT_PARTIAL',
        symbol: pos.symbol,
        exchange: pos.exchange,
        product: pos.product,
        direction: 'SELL',
        day: dayIso,
        qty: sellQty,
        price: input.price,
        positionId: slice.id,
        journalRequired: true,
        journalStatus: 'pending',
        manual: true,
      };
      return {
        ...s,
        openPositions: s.openPositions.map((p) => (p.id === pos.id ? remaining : p)),
        closedPositions: [slice, ...s.closedPositions],
        pendingEvents: [...s.pendingEvents, event],
      };
    });
    return eventId;
  }, []);

  const skipEvent = useCallback((eventId: string) => {
    setState((s) => ({
      ...s,
      pendingEvents: s.pendingEvents.map((e) =>
        e.id === eventId ? { ...e, journalStatus: 'skipped' } : e
      ),
    }));
  }, []);

  const saveQuickThesis = useCallback((positionId: string, patch: Partial<Position>) => {
    setState((s) => {
      const apply = (p: Position) => (p.id === positionId ? { ...p, ...patch } : p);
      return {
        ...s,
        openPositions: s.openPositions.map(apply),
        closedPositions: s.closedPositions.map(apply),
      };
    });
  }, []);

  // ---------- return loop ----------
  const relogin = useCallback(async () => {
    const account = await reloginZerodha();
    setState((s) => ({
      ...s,
      brokers: s.brokers.map((b) => (b.broker === 'zerodha' ? account : b)),
    }));
  }, []);

  const forceRelogin = useCallback(() => {
    setState((s) => ({
      ...s,
      brokers: s.brokers.map((b) =>
        b.broker === 'zerodha' ? { ...b, connectionHealth: 'relogin_needed' } : b
      ),
    }));
  }, []);

  const sync = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await runSync({ firstSync: false });
      let found = 0;
      setState((s) => {
        // merge in pending events that aren't already journaled/known
        const knownIds = new Set([
          ...s.pendingEvents.map((e) => e.id),
          ...Object.keys(s.journals),
        ]);
        const fresh = res.pendingEvents.filter((e) => !knownIds.has(e.id));
        found = fresh.length;
        return {
          ...s,
          openPositions: res.openPositions,
          closedPositions: res.closedPositions,
          pendingEvents: [...s.pendingEvents, ...fresh],
          needsReview: res.needsReview,
          lastSyncedAt: res.syncedAt,
          brokers: s.brokers.map((b) =>
            b.broker === 'zerodha' ? { ...b, lastSyncedAt: res.syncedAt } : b
          ),
        };
      });
      return { found };
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const completeJournal = useCallback((eventId: string, entry: Partial<JournalEntry>) => {
    setState((s) => {
      const event = s.pendingEvents.find((e) => e.id === eventId);
      const kind: 'entry' | 'exit' =
        event && (event.type === 'EXIT_FULL' || event.type === 'EXIT_PARTIAL') ? 'exit' : 'entry';
      const journal: JournalEntry = {
        id: `j-${eventId}`,
        eventId,
        kind,
        createdAt: new Date().toISOString(),
        durationSeconds: entry.durationSeconds ?? 60,
        amendments: [],
        ...entry,
      };
      // Denormalise the journal onto the linked position so detail views,
      // analytics and post-mortems read a complete record (esp. manual trades).
      const denorm = (p: Position): Position => {
        if (!event || p.id !== event.positionId) return p;
        if (kind === 'entry') {
          return {
            ...p,
            strategyTag: entry.strategyTag ?? p.strategyTag,
            thesis: entry.thesis ?? p.thesis,
            horizon: entry.horizon ?? p.horizon,
            targetPrice: entry.targetPrice ?? p.targetPrice,
            stopLoss: entry.stopLoss ?? p.stopLoss,
            conviction: entry.conviction ?? p.conviction,
            emotions: entry.emotions ?? p.emotions,
            ideaSource: entry.ideaSource ?? p.ideaSource,
          };
        }
        return {
          ...p,
          exitReason: entry.exitReason ?? p.exitReason,
          reflection: entry.reflection ?? p.reflection,
          planAdherence: entry.planAdherence ?? p.planAdherence,
          retake: entry.retake ?? p.retake,
          emotions: entry.emotions ?? p.emotions,
        };
      };
      return {
        ...s,
        journals: { ...s.journals, [eventId]: journal },
        openPositions: s.openPositions.map(denorm),
        closedPositions: s.closedPositions.map(denorm),
        pendingEvents: s.pendingEvents.map((e) =>
          e.id === eventId ? { ...e, journalStatus: 'completed', journalId: journal.id } : e
        ),
      };
    });
  }, []);

  const deferEvent = useCallback((eventId: string) => {
    const until = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    setState((s) => ({
      ...s,
      pendingEvents: s.pendingEvents.map((e) =>
        e.id === eventId ? { ...e, journalStatus: 'deferred', deferredUntil: until } : e
      ),
    }));
  }, []);

  const confirmInferredPrice = useCallback((eventId: string, price: number) => {
    setState((s) => ({
      ...s,
      pendingEvents: s.pendingEvents.map((e) =>
        e.id === eventId ? { ...e, price, inferred: false } : e
      ),
    }));
  }, []);

  // ---------- coaching ----------
  const fetchPostMortem = useCallback(
    async (pos: Position) => {
      const cached = state.postMortems[pos.id];
      if (cached) return cached;
      const pm = await generatePostMortem(pos);
      setState((s) => ({ ...s, postMortems: { ...s.postMortems, [pos.id]: pm } }));
      return pm;
    },
    [state.postMortems]
  );

  // ---------- billing / trial ----------
  const setTrialDay = useCallback((day: number) => {
    setState((s) => ({ ...s, subscription: { ...s.subscription, trialDay: day } }));
  }, []);

  const setTier = useCallback((tier: Tier) => {
    setState((s) => ({ ...s, subscription: { ...s.subscription, tier } }));
  }, []);

  const upgrade = useCallback((plan: 'monthly' | 'annual') => {
    setState((s) => ({ ...s, subscription: { ...s.subscription, tier: 'pro', plan } }));
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState());
  }, []);

  // ---------- derived ----------
  const pendingGateEvents = useMemo(() => {
    const now = Date.now();
    return state.pendingEvents.filter((e) => {
      if (e.manual) return false; // manual trades journal inline, never block the app
      if (!e.journalRequired) return false;
      if (e.journalStatus === 'completed' || e.journalStatus === 'skipped') return false;
      if (e.journalStatus === 'deferred' && e.deferredUntil && new Date(e.deferredUntil).getTime() > now)
        return false;
      return true;
    });
  }, [state.pendingEvents]);

  const allPositions = useMemo(
    () => [...state.openPositions, ...state.closedPositions],
    [state.openPositions, state.closedPositions]
  );

  const hasBroker = state.brokers.length > 0;

  const thesisGap = useMemo<ThesisGap>(() => {
    const open = state.openPositions.filter((p) => !hasThesis(p));
    const closed = state.closedPositions.filter((p) => !hasReflection(p));
    return { open, closed, all: [...open, ...closed], count: open.length + closed.length };
  }, [state.openPositions, state.closedPositions]);

  const value: StoreValue = {
    ...state,
    setProfileField,
    setExperience,
    setOnboardingStage,
    connect,
    firstSync,
    finishOnboarding,
    addManualBuy,
    addManualSell,
    skipEvent,
    saveQuickThesis,
    relogin,
    forceRelogin,
    sync,
    completeJournal,
    deferEvent,
    confirmInferredPrice,
    fetchPostMortem,
    setTrialDay,
    setTier,
    upgrade,
    isSyncing,
    reset,
    pendingGateEvents,
    allPositions,
    hasBroker,
    thesisGap,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

// Convenience for demo fixtures that need the canonical seed without store.
export { OPEN_POSITIONS, CLOSED_POSITIONS };
