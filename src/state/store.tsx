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
  ExperienceBand,
  JournalEntry,
  Position,
  PostMortem,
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
        openPositions: res.openPositions,
        closedPositions: res.closedPositions,
        pendingEvents: [],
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
      return {
        ...s,
        journals: { ...s.journals, [eventId]: journal },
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
      if (!e.journalRequired) return false;
      if (e.journalStatus === 'completed') return false;
      if (e.journalStatus === 'deferred' && e.deferredUntil && new Date(e.deferredUntil).getTime() > now)
        return false;
      return true;
    });
  }, [state.pendingEvents]);

  const allPositions = useMemo(
    () => [...state.openPositions, ...state.closedPositions],
    [state.openPositions, state.closedPositions]
  );

  const value: StoreValue = {
    ...state,
    setProfileField,
    setExperience,
    setOnboardingStage,
    connect,
    firstSync,
    finishOnboarding,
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
