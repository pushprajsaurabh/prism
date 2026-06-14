# Prism — Frontend Prototype

An end-to-end, clickable prototype of **Prism**, the AI trade-journaling & coaching platform described in [`docs/PRD.md`](docs/PRD.md). Built as a modular React app so it can grow into the production product. The UI is intentionally neutral — the design language is meant to be refined later.

> Scope: covers core journeys **J1–J4**. Login/signup is omitted by design. There is **no real backend** — every network call is a placeholder in `src/api/` returning mock data.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
npm run lint     # tsc --noEmit
```

Open the app and you'll land in **onboarding**. State persists in `localStorage`; use the floating **⚙ demo controls** (bottom-right) to jump trial day, switch tier (trial / free / pro), force a Zerodha re-login, simulate a new sync, or reset onboarding.

## The journeys, and where to find them

| Journey | Where | Notes |
|---|---|---|
| **J1 Onboarding** | `src/features/onboarding/` | welcome → profile → broker connect (Zerodha redirect / Dhan token) → animated sync → **True Cost aha card** → retro-journal backfill. The "Prism is armed" empty-portfolio state is reachable via *"I don't have positions yet"* on the connect step. |
| **J2 Return loop** | `src/features/journal/`, `src/features/dashboard/` | The **Journal Gate** blocks the dashboard while journals are pending: Quick Capture, defer-once, swipeable batch queue, inferred-price confirm, entry & exit forms (with thesis-vs-outcome contrast), and the closed-trade truth reward. Trigger it with **demo controls → Simulate sync**. |
| **J3 Weekly review** | `src/features/coach/Coach.tsx` | AI Weekly Digest (Patterns / Discipline / One Question) + deterministic analytics: idea-source performance, by-strategy expectancy, Discipline Score breakdown, charges analytics. |
| **J4 Trial & upgrade** | `src/features/billing/Upgrade.tsx` | Value-evidence header, ₹399/₹2,999 plans + founding-member, Razorpay-mock checkout. Set tier to **free** in demo controls to see the blurred-number paywall teasers across surfaces. |

## Architecture

```
src/
  types/          Domain model (mirrors PRD §10: Fill, TradeEvent, Position, JournalEntry, …)
  lib/            Pure logic — the real charges engine, MTF interest accrual, breakeven,
                  discipline score, analytics, tier entitlements, formatters
  data/           Mock fixtures (Rohit's portfolio) + journal taxonomy (Appendix B)
  api/            ⟵ PLACEHOLDER API LAYER. Swap these bodies for real HTTP calls.
  state/          Central store (onboarding, trial clock, journal queue, sync) via Context
  components/     Shared UI + the signature TrueCostCard / ChargeBreakdownSheet / AppShell
  features/       Screens grouped by journey (onboarding, journal, dashboard, coach, billing)
```

### Replacing the mocks with a real API
Everything backend-shaped lives behind `src/api/index.ts` (`connectBroker`, `reloginZerodha`, `runSync`, `getWeeklyDigest`, `generatePostMortem`, `createSubscription`). Replace those function bodies (or swap the module for an HTTP client) and the UI is unchanged. The **charges engine** in `src/lib/charges.ts` is real, deterministic logic — in production it would run server-side, but it's correct as written.

### What's faithful to the PRD
- **Scrip-level MTF interest** accrual → rising breakeven (the wedge feature), computed from versioned fee schedules in `src/lib/feeSchedules.ts`.
- **Determinism boundary**: all numbers come from the engine; the (mocked) "LLM" only narrates and questions — never computes P&L or states targets.
- **Journaling stays free**; charges/analytics/AI sit behind the paywall (`src/lib/entitlements.ts`).
- Estimated figures carry the `≈` affordance → methodology page.

## Not built (deferred, per scope)
Real auth, real broker integration, V1.5/V2 surfaces (event radar, fundamentals, conversational coach), push notifications, and final visual design.
