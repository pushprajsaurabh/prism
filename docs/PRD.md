# Prism — AI Trade Journaling & Coaching Platform
## Product Requirements Document

| | |
|---|---|
| **Version** | 1.3 |
| **Date** | 10 June 2026 |
| **Status** | Draft for review |
| **Author** | Product (with Claude) |
| **Scope** | V1 (+ phased V1.5 / V2 commitments) |

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Problem Statement & Opportunity](#2-problem-statement--opportunity)
3. [Target Users & Personas](#3-target-users--personas)
4. [Goals, Non-Goals & Success Metrics](#4-goals-non-goals--success-metrics)
5. [Competitive Landscape](#5-competitive-landscape)
6. [Product Principles](#6-product-principles)
7. [Core User Journeys](#7-core-user-journeys)
8. [Functional Requirements](#8-functional-requirements)
   - F1: Broker Connection & Authentication
   - F2: Trade Capture & Sync Engine
   - F3: Mandatory Journaling
   - F4: Charges Engine & True Net P&L
   - F5: Analytics, Insights & AI Coaching
   - F6: Open-Position Intelligence (V1.5/V2)
   - F7: Freemium, Trial & Billing
   - F8: Notifications & Re-engagement
9. [Non-Functional Requirements](#9-non-functional-requirements)
10. [Data Model (Conceptual)](#10-data-model-conceptual)
11. [AI Architecture & Cost Model](#11-ai-architecture--cost-model)
12. [Compliance & Regulatory Posture](#12-compliance--regulatory-posture)
13. [Pricing & Packaging](#13-pricing--packaging)
14. [Instrumentation & Analytics Plan](#14-instrumentation--analytics-plan)
15. [Release Plan & Phasing](#15-release-plan--phasing)
16. [Risks & Mitigations](#16-risks--mitigations)
17. [Open Questions](#17-open-questions)
18. [Appendices](#appendices)
    - A: Broker Fee Schedules (versioned config)
    - B: Journal Taxonomy (setups, emotions, mistakes)
    - C: Discipline Score Formula
    - D: Sample AI Weekly Digest
    - E: Known Broker API Constraints

---

## 1. Product Overview

### 1.1 One-liner

**Prism is an AI trading coach that captures every equity trade from your broker, makes you write down *why* you took it, shows you your true P&L after every hidden charge (including MTF interest), and turns your own history into coaching on strategy, discipline, and psychology.**

### 1.2 Vision

Most Indian retail traders lose money not because they lack information, but because they never close the loop between *decision → outcome → reflection*. Brokers show positions; they don't show patterns. Prism's vision is to be the layer above the broker that makes a trader self-aware: every trade has a recorded thesis, every position has an honest cost, and every week the trader gets a mirror held up to their own behavior.

### 1.3 What Prism is — and is not

| Prism IS | Prism IS NOT |
|---|---|
| A journaling system with enforced reflection | A trading terminal (no order placement) |
| A true-cost P&L engine (incl. MTF interest) | A tip/recommendation service |
| An AI coach analyzing *your own* behavior | A signals or advisory product (SEBI IA/RA boundary) |
| A read-only consumer of broker APIs | A broker, sub-broker, or execution venue |

### 1.4 V1 Scope boundaries

- **Segment:** Equity only — **CNC (delivery)** and **MTF** product types. Cash-equity intraday (MIS), F&O, commodities, currency are out of scope for V1 (see Non-Goals).
- **Brokers:** Zerodha (Kite Connect) and Dhan (DhanHQ v2). One broker on free tier; multi-broker behind paywall.
- **Platform:** Responsive web app (installable PWA). Native mobile apps deferred.
- **Market:** India (NSE/BSE), INR, English UI at launch.

---

## 2. Problem Statement & Opportunity

### 2.1 The three compounding problems

**P1 — Traders don't know *why* they win or lose.**
Retail traders rarely record their thesis at entry, and almost never at exit. Post-hoc memory is rewritten by outcome bias ("I knew it would fall"). Without a contemporaneous record, no honest pattern analysis is possible. Existing journaling tools (spreadsheets, Notion, TradeZella-style imports) are opt-in and therefore abandoned within weeks.

**P2 — Traders don't know their *true* P&L, especially on MTF.**
Neither Zerodha nor Dhan provides a **scrip-level breakdown of all charges** on an active or closed position. MTF is the worst case: interest accrues daily (Zerodha 0.04%/day; Dhan from ~0.0342%/day, slab-based) but is posted to the *account ledger* — weekly lump sums on Dhan, daily aggregate debits on Zerodha — never attributed to a specific stock. A trader holding three MTF positions has no native way to answer: *"What has RELIANCE actually cost me so far, and what does it need to move for me to break even?"* Pledge charges, DP charges, STT, stamp duty, and GST further blur the picture. Many MTF positions that look green are red after carry cost.

**P3 — No feedback loop exists.**
Brokers optimize for transactions, not improvement. There is no product in the Indian market that connects *recorded intent* + *true cost* + *outcome* into coaching. This is the gap Prism owns.

### 2.2 Why now

- MTF books at Indian brokers have grown multi-fold since 2023; SEBI's pledge mandate made MTF mechanically standardized and API-visible.
- Broker APIs matured: Kite Connect price dropped to ₹500/mo per app key; DhanHQ v2 is free with historical trade endpoints.
- LLM cost/quality crossover: per-user coaching that was uneconomical in 2023 now costs single-digit ₹ per user-month at V1 scope.
- TradeZella et al. validated willingness-to-pay for journaling globally ($24–49/mo), but have no India broker integrations, no INR charge engine, and no MTF concept.

### 2.3 The wedge

The **scrip-level all-in cost number for MTF** is the wedge feature: it is concrete, verifiable, currently unavailable anywhere, and it makes the user connect their broker on day one. Journaling and coaching are the retention engine that the wedge feeds.

---

## 3. Target Users & Personas

### 3.1 Primary persona — "Leveraged Swing Trader" (Rohit, 29)

- Salaried professional; trades evenings/weekends planning, executes via app during market hours.
- 5–25 open positions; uses MTF for conviction trades, CNC for longer holds. Portfolio ₹3–15L, MTF exposure ₹1–5L.
- Knows he's paying MTF interest but has never computed per-position carry. Suspects his "profitable" trading is break-even after costs.
- Has tried journaling in Notes/Excel three times; abandoned each time.
- **Jobs to be done:** "Tell me what each position truly costs me." "Force me to be honest about why I entered." "Show me which of my setups actually make money."
- **Willingness to pay:** ₹300–500/mo if the product demonstrably saves one bad trade a month.

### 3.2 Secondary persona — "Improving Beginner" (Sneha, 24)

- 1–3 years in markets, CNC-only, small capital (₹50K–2L). Heavily influenced by social media trade ideas.
- Doesn't yet distinguish strategy from impulse; needs the journaling discipline more than the charges engine.
- Likely free-tier resident for months; converts when she starts using MTF or wants the AI coach.
- **Role in strategy:** top-of-funnel volume, word-of-mouth, future conversions. Free tier must genuinely serve her.

### 3.3 Tertiary persona — "Multi-broker Power User" (Arvind, 41)

- Trades across Zerodha + Dhan (and others) to arbitrage MTF rates and stock lists. ₹25L+ deployed.
- Wants consolidated true P&L across brokers; least price-sensitive; most demanding on data accuracy.
- **Role in strategy:** anchor for the paid tier (multi-broker is paywalled); source of credibility in trader communities.

### 3.4 Explicit non-targets (V1)

Scalpers/intraday-first traders, F&O-primary traders, advisors managing other people's money (compliance surface), algo traders (they have their own tooling).

---

## 4. Goals, Non-Goals & Success Metrics

### 4.1 Product goals (12 months post-launch)

1. **G1 — Habit:** ≥70% of detected trade events receive a completed journal entry within 48h (the "journal completion rate").
2. **G2 — Trust:** Charges estimates within ±2% of broker contract-note actuals for ≥95% of audited positions (excluding broker fee-schedule change windows).
3. **G3 — Revenue:** 8–12% trial→paid conversion; ₹8L+ MRR by month 12 (≈1,700–2,200 paying users at blended ₹399).
4. **G4 — Retention:** ≥40% M3 retention for users who completed ≥5 journals in trial.
5. **G5 — Outcome (north-star aspiration):** users active ≥3 months show measurable improvement on at least one coached dimension (discipline score, plan-adherence rate, or cost-awareness behaviors like reduced MTF holding period on losers).

### 4.2 North Star Metric

**Weekly Reflected Trades (WRT):** number of trade events per week that have both (a) a completed journal entry and (b) a viewed true-P&L breakdown. This single metric requires capture, journaling, and the charges engine to all work — and predicts both retention and conversion.

### 4.3 Non-Goals (V1)

- ❌ Order placement / trade execution of any kind (keeps us read-only, lowers security & regulatory surface).
- ❌ F&O, intraday (MIS), commodities, currency, mutual funds, IPO tracking.
- ❌ Buy/sell recommendations, target prices, or anything triggering SEBI IA/RA registration requirements.
- ❌ Social/community features (leaderboards, shared journals).
- ❌ Native iOS/Android apps (PWA must suffice).
- ❌ Brokers beyond Zerodha and Dhan (architecture must be broker-pluggable, but no third integration commitment).
- ❌ Tax computation / capital-gains reports (V2 candidate; data model must not preclude it).

### 4.4 Guardrail metrics

- Journal fatigue: % of journals completed in <20 seconds with minimum-length text (gaming indicator) must stay <15%.
- Sync failure rate (user returns, sync errors) <2% of sessions.
- AI cost per active user-month ≤ ₹25 at V1 feature scope.
- Complaint rate on charge-estimate disputes <1% of paying users/month.

---

## 5. Competitive Landscape

| Player | What they do | Why Prism wins |
|---|---|---|
| **TradeZella, Tradervue, Edgewonk** (global) | Journaling + analytics on imported trades | No India broker APIs, no INR charges engine, no MTF concept, USD pricing (₹2,000+/mo equivalent), journaling is optional not enforced |
| **Zerodha Console / Dhan statements** | Account-level P&L, tradebook, ledger | No scrip-level charge attribution (esp. MTF interest), zero journaling, zero coaching — they are the *data source*, not the competitor |
| **Indian journaling apps / Sheets templates** | Manual entry journals | Manual entry dies in weeks; no charges engine; no AI |
| **Sensibull/Quantsapp etc.** | F&O analytics | Different segment; validates Indian WTP for trading SaaS (₹800–1,600/mo) |
| **ChatGPT + screenshots** (real competitor) | Ad-hoc reflection | No data pipeline, no enforcement, no persistent memory of trader's history; Prism's moat is the structured longitudinal dataset |

**Positioning statement:** For active equity traders on Zerodha and Dhan who use delivery and MTF, Prism is the AI trading coach that enforces trade journaling and reveals true scrip-level P&L after all charges — unlike broker consoles (no attribution, no reflection) and global journaling tools (no India integration, no cost truth).

---

## 6. Product Principles

1. **The journal is sacred, the prompt is merciful.** Journaling is mandatory, but the *minimum honest entry* must take <60 seconds. Friction belongs on skipping, not on writing.
2. **Never show a P&L we don't believe.** Every net figure is labeled estimated vs reconciled; methodology is one tap away. Trust is the product.
3. **Coach, don't tip.** The AI speaks only about the user's own data and publicly known facts. It never says buy/sell/hold/target. This is both a compliance line and a product identity.
4. **Honest about being estimates.** Where broker data is missing (Kite historical tradebook), we say what we inferred and how to correct it.
5. **Read-only forever** (V1 horizon). No order placement. The user's broker is for execution; Prism is for thinking.
6. **The free tier must be genuinely useful for a single-broker CNC beginner** — and genuinely incomplete for a leveraged multi-broker trader.

---

## 7. Core User Journeys

### J1 — Onboarding (target: <4 minutes to "aha")

1. Sign up (email OTP or Google). Capture: trading experience band, segments used (we confirm equity CNC/MTF), broker(s).
2. Connect broker:
   - **Zerodha:** redirect to Kite login → user authenticates → request token exchanged server-side. We explain *before* redirect: "Read-only. We never place orders. You'll re-login each visit — that's a Zerodha rule, not ours."
   - **Dhan:** guided flow to generate access token on Dhan web → paste token (Dhan tokens are long-lived; no daily re-login). V1.5: Dhan OAuth partner flow if/when granted.
3. Initial snapshot sync: holdings (CNC + MTF flagged), positions, today's trades (both brokers), trade history backfill (Dhan: API up to N months; Zerodha: today only + optional Console tradebook CSV upload offered immediately — "Want your history? Upload your tradebook from Console, 2 minutes").
4. **The aha moment (must land in first session):** for any existing MTF holding, show the True Cost Card — *"INFY (MTF): unrealized +₹2,140 gross, but ₹1,612 accrued interest + ₹487 entry charges + ~₹318 estimated exit charges = **+₹40 true P&L. Breakeven: ₹1,548.2, rising ₹0.62/day.**"* If no MTF positions, show CNC equivalent with all-in costs and breakeven.
5. Existing open positions get **retro-journal prompts** (relaxed, non-blocking, "backfill your thesis") — only *new* trade events trigger mandatory flow. Pre-Prism lots use the broker's average price as the P&L baseline (charges before first sync are not retro-estimated except MTF interest-to-date, which we can compute from broker-reported funded value).
6. **Empty-portfolio state:** a user with no holdings and no trades sees a "Prism is armed" state — explanation of what happens on their next trade, plus a sample True Cost Card on a demo position so the value is legible before the first trade.
6. Trial starts at broker-connect (not signup). Day-0 email states what happens on day 15.

### J2 — The Return Visit (core loop)

1. User opens Prism (any day). If Zerodha session expired → one-tap "Sync Zerodha" re-login. Dhan syncs silently.
2. Sync engine diffs current state vs last snapshot → produces **Trade Events** (see F2): entries, adds, partial exits, full exits, MTF↔CNC conversions.
3. **Journal Gate:** if pending journal-required events exist, the user lands on the journaling flow *before* the dashboard (see F3 for exact blocking rules). Events are grouped per scrip-direction for sanity (3 buy fills of TATAMOTORS = 1 journal).
4. After journaling: dashboard with open positions (true P&L each), recent closed trades, discipline streak, coach highlights.
5. Exit journals additionally show the **outcome vs thesis contrast**: "You entered planning a swing to ₹920 with SL ₹845. You exited at ₹858 — 11 days early, above SL. What happened?" (pre-filled context makes honest reflection easy).

### J3 — Weekly Review (retention engine)

- Sunday evening (configurable): push/email — "Your week: 7 trades, 5 journaled on time, true P&L +₹3,412 after ₹1,872 charges. Your 'earnings momentum' setup is 4/5 this month; your 'tip from X' trades are 0/3. Read your coach review →"
- In-app: AI Weekly Digest (see F5 + Appendix D). 3 sections: Patterns, Discipline, One Question to sit with.

### J4 — Trial Expiry & Upgrade (day 14+)

- Day 10: "4 days left" with personalized evidence of value: "Prism has tracked ₹4,212 in charges across 13 trades you'd otherwise not see."
- Day 15+: free tier rules apply (see F7). Journal Gate still works (journaling stays free — the habit is the moat); charges engine, net P&L, AI coach, >30d history lock with contextual upgrade prompts showing *blurred real numbers* ("Your true P&L this month: ₹•••• — unlock").
- Upgrade: Razorpay (UPI/cards), monthly/annual; restore full state instantly.

### J5 — Multi-broker consolidation (paid)

Arvind connects Dhan after Zerodha → consolidated dashboard with per-broker filter; same scrip held at both brokers shown as separate positions with a combined roll-up row; charges computed per broker's own fee schedule.

---

## 8. Functional Requirements

Requirement IDs use `F<area>.<n>`. Priority: **P0** = V1 launch blocker, **P1** = V1 fast-follow (≤6 weeks post-launch), **P2** = V1.5/V2.

---

### F1 — Broker Connection & Authentication

| ID | Requirement | Priority |
|---|---|---|
| F1.1 | Zerodha via Kite Connect (paid app key, ₹500/mo): the Kite Connect login flow **is** Zerodha's OAuth-equivalent (redirect → user authenticates on Zerodha's domain → `request_token` callback → server-side exchange → `access_token`). No separate OAuth API exists or is needed. Tokens stored encrypted (KMS envelope), never on client. | P0 |
| F1.1a | **Multi-tenant precondition (existential):** a Kite Connect app is **single-user by default** — bound to one client ID. Multi-user access (any Zerodha client logging into our app) is granted **only by Zerodha's compliance team** (kiteconnect@zerodha.com, product details required), historically to exchange-approved mass-market platforms (smallcase, Streak, Sensibull). Zerodha's own guidance: get the go-ahead **before starting the project**. This approval is therefore a **Phase-0 entry gate**, not a Phase-1 launch gate. Our pitch assets: read-only scope, no order placement, no market-data redistribution, journaling/analytics-only product. | P0 — blocks everything Zerodha |
| F1.2 | Kite tokens expire daily (~6–7:30 AM IST flush) **even via the OAuth flow** — this is an exchange-guideline-driven policy, not an auth-method limitation. UI surfaces connection state: `Connected` / `Re-login needed` / `Error`. Re-login is one tap, completes in <10s, immediately triggers sync. | P0 |
| F1.2a | **Refresh-token ask:** Kite Connect issues `refresh_token`s ("long-standing read permissions") only to select approved platforms (e.g., smallcase). Formally request this grant during commercial app review (§17 Q2), pitching our read-only scope. If granted: daily re-login disappears for Zerodha and background sync (F2, F8) unlocks. **Plan of record assumes NOT granted**; treat as upside. | P0 (ask) / P2 (build) |
| F1.3 | Dhan primary path: **Partner OAuth consent flow** (documented in DhanHQ v2: `generate-consent` → browser login with Dhan credentials + 2FA → `consume-consent` returns `accessToken` + `expiryTime`). Requires partner_id/secret from Dhan BD (§17 Q1). Fallback (P0, ships regardless): guided self-generated token paste — user-selectable validity **8 hours to 30 days** (we instruct 30d); token validated on entry (profile fetch); renewal prompted ≥3 days before expiry. | P1 (OAuth) / P0 (fallback) |
| F1.4 | Per-broker connection health on dashboard; a stale connection (>72h without successful sync) triggers email/push nudge. | P0 |
| F1.5 | Disconnect = revoke + delete tokens immediately; trade/journal history retained (user data, not broker data). Full account deletion purges everything (DPDP). | P0 |
| F1.6 | Broker adapter interface (`BrokerAdapter`: auth, holdings, positions, trades-today, trade-history?, conversions) so broker #3 is config + adapter, not a rewrite. | P0 (architecture) |
| F1.7 | Free tier: exactly 1 broker connection. Attempting a second → upgrade prompt. Paid: both (and future brokers). Downgrade behavior: user picks which broker stays active; the other pauses (no sync) but history remains visible per history-window rules. | P0 |
| F1.8 | *(merged into F1.3 — Dhan Partner OAuth is the primary path at P1; manual token paste is the P0 fallback.)* | — |

**Edge cases:** Kite login lands with `request_token` reuse (reject, restart flow); user connects a *different* Zerodha client ID than before (treat as new broker account entity, warn about mixed history); API key rate limits (Kite: ~3 req/s — sync engine batches; Dhan: 20K/day — fine).

---

### F2 — Trade Capture & Sync Engine

The heart of the product. Sync is **visit-triggered** (no background polling is possible for Zerodha; Dhan background sync is P1).

#### F2.1 Sync algorithm (P0)

On each authenticated visit (and ≤ every 15 min while session active during market hours):

1. Fetch: tradebook (today), positions, holdings (with MTF quantity split), and for Dhan additionally trade-history since `last_synced_at`.
2. **Fill ingestion:** raw fills are stored immutably (`fills` table) keyed by broker trade ID (dedupe-safe; re-sync is idempotent).
3. **Event derivation:** fills roll up into **Trade Events** per (account, symbol, product-type, direction, day): `ENTRY_NEW`, `ENTRY_ADD` (averaging), `EXIT_PARTIAL`, `EXIT_FULL`, `CONVERT_MTF_TO_CNC`, `CONVERT_CNC_TO_MTF`.
4. **Position building:** events update Position objects (per account × symbol × product-type). CNC and MTF in the same scrip are **separate positions** (different cost structures), with an optional combined view.
5. **Lot matching:** FIFO lot matching for realized P&L (matches income-tax convention; weighted-average shown as a secondary toggle). Partial exits consume oldest lots first; each closed lot carries its allocated charges.

#### F2.2 The Zerodha gap — holdings-diff inference (P0)

Kite Connect provides **only the current day's tradebook**; no historical trades endpoint. If the user doesn't visit Prism on a trading day, that day's fills are unrecoverable via API. Resolution, in order:

1. **Same-day capture** whenever the user visits on the trade day (the mandatory-journal habit loop makes this the common case — by design).
2. **Holdings/positions diff inference:** on return after a gap, diff current holdings (qty, avg price, MTF split) vs last snapshot. Quantity deltas ⇒ inferred trade events with **estimated execution price** derived from avg-price algebra (new_avg×new_qty − old_avg×old_qty)/Δqty for buys; sells inferred at unknown price → marked `INFERRED`, user asked to confirm/correct price in the journal flow ("We detected you sold 50 HDFCBANK while you were away — around what price?"). Inferred events still require journals (flagged `RETROSPECTIVE`). **Ambiguity rule:** if both buys and sells plausibly occurred in the gap (avg-price algebra inconsistent with a single-direction delta), do **not** guess a sequence — emit one `NEEDS_REVIEW` item per scrip and lead the user straight to the Console CSV import ("2 minutes gets this exact").
3. **Console tradebook CSV upload:** first-class importer (drag-drop, column mapping fixed for Console format) that *reconciles and replaces* inferred events with exact fills. Prompted contextually whenever inferred events exist.
4. Dhan needs none of this (historical trades API) — Dhan backfill window on connect: 6 months (configurable).

#### F2.3 Trade-event completeness rules (P0)

- BTST on CNC: buy day-1, sell day-2 — normal CNC flow (charges engine handles delivery-rate STT both legs).
- Same-day buy+sell in CNC (broker treats as intraday): V1 policy — capture, label `INTRADAY_LIKE`, exclude from CNC analytics, apply intraday charge rates, no mandatory journal (out-of-scope segment leaking in; don't punish the user, don't pollute the data). Documented visibly.
- MTF↔CNC conversions: position continuity is preserved (thesis carries over; no new entry journal) but the **charge clock changes** — MTF interest stops/starts at conversion timestamp; a `CONVERSION` annotation appears in the position timeline. Conversion detected via positions/holdings product-type deltas.
- Corporate actions (P1): splits/bonuses detected via qty jump with proportional avg-price drop + corporate-action calendar lookup → adjust lots, do **not** create trade events or journal prompts. Until P1 ships, flag anomalous diffs as `NEEDS_REVIEW` rather than generating false trades. Dividends: recorded as position income (P2, feeds true-return).
- Off-app trades (user trades on Kite/Dhan apps directly — the *normal* case): fully supported; that's the whole point of API capture.
- Auction/physical-delivery edge cases, OFS, buyback tenders: `NEEDS_REVIEW` queue, manual classification (P1).

#### F2.4 Sync UX (P0)

- Sync progress is visible (skeleton + "found 3 new trade events"); failures show cause and retry. Last-synced timestamp always visible per broker.
- A `NEEDS_REVIEW` inbox for anomalies; nothing silently guessed without a badge.

---

### F3 — Mandatory Journaling

The behavioral core. Design tension: *mandatory* must not become *hated*.

#### F3.1 The Journal Gate (P0)

- Trigger: any pending journal-required Trade Event (`ENTRY_NEW`, `ENTRY_ADD`, `EXIT_PARTIAL`, `EXIT_FULL`).
- Gate behavior: on app open, pending journals are presented **before the dashboard**. Dashboard, analytics, and coach are **blocked** until pending journals are completed — with these mercy rules:
  - **Quick Capture:** a 45–60-second minimum honest entry (structured fields + one mandatory free-text ≥80 chars). Full enrichment optional later.
  - **Defer once:** each event can be deferred **once for up to 24h** ("I need to think"). Deferred events show a countdown; after expiry the gate hardens (no second defer).
  - **Batch flow:** multiple pending events are a swipeable queue with carry-over of repeated fields (e.g., same strategy tag across 3 adds).
  - Open-position *True Cost Cards remain visible inside the gate* (we never hide what their money is doing; we only gate analysis & coaching).
- Anti-gaming: entries <20s with near-duplicate text are accepted (never block the user's data) but flagged `LOW_EFFORT`; the coach addresses it ("4 of your last 6 journals were one-liners — want to tell me what's making journaling feel like a tax?") and `LOW_EFFORT` entries are excluded from strategy-pattern confidence.

#### F3.2 Entry journal — fields (P0)

| Field | Type | Required |
|---|---|---|
| Strategy/Setup | tag (user's library, seeded from Appendix B; create-new inline) | ✅ |
| Trade thesis | free text ≥80 chars ("Why this stock, why now?") | ✅ |
| Time horizon | enum: <1w / 1–4w / 1–3m / >3m | ✅ |
| Planned target price | number (optional but coached — "no target?" nudge) | ◻️ |
| Planned stop-loss | number | ◻️ (mandatory if MTF — leverage without an exit plan is a coached red flag, but field itself stays skippable with friction: "Skip — I have no stop" explicit button) |
| Conviction | 1–5 | ✅ |
| Emotional state | multi-tag (Appendix B: calm, FOMO, revenge, boredom, confident, anxious…) | ✅ |
| Idea source | enum: own analysis / screener / news / social media / friend / advisory | ✅ |
| Why MTF? (MTF only) | enum: capital efficiency / conviction sizing / short-term leverage / only option | ✅ for MTF |
| Max acceptable carry (MTF only) | days or ₹ ("How long are you willing to pay interest?") | ◻️ coached |

`ENTRY_ADD` (averaging) gets a shortened form + the loaded question: **"You're adding. Is this plan or hope?"** with original thesis displayed alongside current price vs original entry.

#### F3.3 Exit journal — fields (P0)

| Field | Type | Required |
|---|---|---|
| Exit reason | enum: target hit / stop hit / thesis invalidated / better opportunity / need funds / fear-discomfort / time stop / margin pressure (MTF) | ✅ |
| Reflection | free text ≥80 chars, prompted with the **thesis-vs-outcome contrast** (entry thesis, plan, and actual shown inline) | ✅ |
| Plan adherence (self-rated) | followed plan / deviated-better / deviated-worse | ✅ |
| Emotional state | multi-tag | ✅ |
| Would you re-take this trade? | yes / no / modified | ✅ |

Partial exits: full exit-journal on **first** partial; subsequent partials in the same position get a 2-field micro-journal (reason + one line) unless ≥7 days have passed. Final exit always gets the full form, plus the **closed-trade summary** immediately after submission: true net P&L, total charges (itemized), holding period, what the journal predicted vs what happened. *Journaling is instantly rewarded with truth — this is the habit loop's dopamine.*

#### F3.4 Retro & inferred journals (P0)

Backfilled/inferred events use a relaxed form (adds "this is from memory" confidence flag); marked `RETROSPECTIVE` and weighted lower in coaching pattern confidence.

#### F3.5 Journal editing & integrity (P0)

Entries are **append-only after a 1-hour edit window**. Later additions are timestamped amendments ("3 days later: actually I think I sold out of fear"). Rationale: the journal's analytical value depends on contemporaneous honesty; silent rewriting destroys it. This is also a marketable trust feature ("your journal can't lie to you").

#### F3.6 Voice input (P1)

Mic button on free-text fields → speech-to-text (works for Hinglish); dramatically lowers the 80-char honesty bar on mobile.

---

### F4 — Charges Engine & True Net P&L

The differentiator. **Strategy: compute estimates from versioned fee schedules + daily accrual, label clearly, reconcile when the user provides documents.**

#### F4.1 Fee schedule config (P0)

- Per-broker, per-product (CNC/MTF), per-exchange (NSE/BSE) **versioned fee schedules with effective dates** (Appendix A holds launch values). Schedules are data, not code; a broker fee change is a config deploy with an effective date, and historical positions keep historical rates.
- Every computed charge stores: amount, rate used, schedule version. Full audit trail per paisa.

#### F4.2 Charge components computed per position (P0)

For each position (and each closed lot), itemized:

1. **Brokerage** — per executed order (₹0 CNC delivery on both brokers at launch; MTF: min(0.3%, ₹20)/order Zerodha, min(0.03%, ₹20)/order Dhan).
2. **STT** — 0.1% buy & sell (delivery rates apply to both CNC and MTF).
3. **Exchange transaction charges** — NSE 0.00297% / BSE 0.00375% (slab config).
4. **SEBI turnover fees** — 0.0001%.
5. **Stamp duty** — 0.015% buy-side.
6. **GST** — 18% on (brokerage + exchange txn + SEBI fees).
7. **DP charges** — per ISIN per sell day (CNC sells; ₹13.5+GST Zerodha, per-schedule Dhan).
8. **Pledge/unpledge charges (MTF)** — Zerodha ₹15+GST per ISIN per pledge day + unpledge on exit; Dhan per schedule.
9. **MTF interest** — the crown jewel; see F4.3.
10. **Square-off charges** — if broker RMS force-closed (₹50+GST Zerodha), detected via trade annotations/user confirmation.

Excluded (account-level, not attributable): AMC, payment gateway fees, ledger penalties. Listed in methodology page as exclusions.

#### F4.3 MTF interest accrual — scrip-level attribution (P0)

This is the feature brokers don't offer. Logic:

- Per MTF position, per calendar day: `funded_amount = max(0, position_value_at_cost − margin_contributed)`. Where the broker doesn't expose per-scrip funded amount, derive from broker margin rules (Zerodha: funded = cost − prescribed margin% by stock category; Dhan: leverage slab by stock) — adapter-specific derivation, marked estimated.
- Daily accrual: `funded_amount × daily_rate` (Zerodha 0.04% flat from T+1, incl. weekends/holidays; Dhan slab rate by funded book size, accrued daily, posted weekly).
- Each position shows: **interest accrued to date, ₹/day burn rate, interest as % of position, projected interest at user's stated max-carry horizon, and the rising breakeven price** (breakeven recomputed daily including all accrued + projected exit charges).
- **Ledger reconciliation (P1):** parse broker ledger exports to true-up our total interest vs the broker's actual debits; distribute variance pro-rata by funded amount; show "reconciled ✓" badge. Until then the methodology page documents expected variance (<±3%).
- Partial exits release funded amount FIFO; interest already accrued sticks to closed lots (allocated to realized P&L of those lots).

#### F4.4 True P&L surfaces (P0)

- **Position card (open):** gross unrealized → minus accrued charges → **true unrealized P&L** + breakeven price (+ daily drift for MTF). One tap → full itemization.
- **Closed trade:** gross realized → itemized charges → **true realized P&L**, plus `% of gross eaten by charges` (the educational stat).
- **Portfolio view:** aggregate true P&L; **Charges Analytics** page: charges by category over time, MTF interest as % of MTF profits, "your charges this year = ₹X, of which avoidable-by-behavior ≈ ₹Y" (e.g., interest on losers held >30d).
- Every estimated figure carries the `≈` affordance → methodology page (formulas, rates, schedule version, exclusions, expected variance). **Trust through transparency, not false precision.**

#### F4.5 Contract-note reconciliation (P1)

Upload contract-note PDFs (or forward email to ingest@prism) → parse → match to fills → replace estimates with actuals at trade-level → `Reconciled ✓`. (Charges-engine accuracy marketing depends on us publishing our own audited variance stats — eat our own dog food.)

---

### F5 — Analytics, Insights & AI Coaching (V1 = structured + periodic AI)

#### F5.1 Deterministic analytics (P0 — no LLM required, always available to paid)

- **By strategy tag:** win rate, avg win/loss, expectancy, true-P&L (after charges), avg holding period, MTF vs CNC split.
- **By behavior dimensions:** idea source performance (own analysis vs social media — the single most persuasive chart we will ever show), conviction-vs-outcome calibration, emotion-tag correlations (entries tagged FOMO: win rate X%), plan-adherence rate, add-on-losers frequency.
- **Discipline Score (0–100, weekly):** formula in Appendix C; components: journal timeliness, stop-loss-stated rate, plan adherence, low-effort journal rate, MTF carry discipline (interest paid on positions held beyond stated max-carry). Shown with trend, never as judgment without explanation.
- **Cost awareness:** charges-to-profit ratio trend; MTF interest leak detection (interest on red positions >N days).

#### F5.2 AI Weekly Digest (P0 — paid; one per week during trial)

LLM-generated (template-constrained, see §11) from the week's journals + outcomes + analytics deltas. Structure (Appendix D): **Patterns** (2–3 observations citing the user's own journal lines back to them), **Discipline** (score delta + one concrete behavior), **One Question** (a single reflective question, not advice). Tone: direct, warm, zero financial recommendations.

#### F5.3 AI Trade Post-Mortem (P0 — paid)

On any closed trade, on-demand: LLM contrasts entry thesis, exit reflection, price path, charges, and the user's history with this strategy tag ("This is your 4th 'breakout' exit on fear before stop — pattern, or three coincidences?"). Cached; one generation per closed trade (regeneration is a paid-tier rate-limited action).

#### F5.4 Pattern Cards (P1)

Asynchronously mined insights pushed when confidence threshold met (≥8 trades supporting): "Your trades entered with 'anxious' tag have −1.8% avg true return vs +2.1% for 'calm'." Cards are dismissable/saveable; saved cards feed the digest.

#### F5.5 Coach memory (P1)

The coach maintains a structured profile (recurring mistakes acknowledged, goals stated, vocabulary the user uses for setups) so digests build continuity ("You said in April you'd stop revenge-trading after losses; this week had zero — third clean week.").

#### F5.6 Conversational coach (V2)

Free-form chat over the user's full journal+P&L history. Deferred: cost, hallucination risk, and the deterministic+digest combo must prove retention first.

---

### F6 — Open-Position Intelligence (V1.5 → V2, paid)

Strictly **informational, never advisory** (see §12). Per open position:

- **Event radar (V1.5):** upcoming earnings date, ex-dividend, corporate actions, index inclusion/exclusion, MTF-list removal risk (broker delisting a scrip from MTF forces action — high-value alert), and **regulatory flags** (GSM/ASM stage changes).
- **Technical context (V1.5):** factual indicator states (price vs 50/200 DMA, RSI value, 52w high/low proximity) presented as data with definitions — no "buy/sell" inference. Requires market-data feed (Kite Connect historical add-on now bundled; Dhan data API free) — feed cost is a paid-tier COGS line.
- **Fundamental snapshot (V2):** PE vs sector, earnings growth trend, promoter pledge %, from licensed data source.
- **Thesis check-in (V1.5):** periodic nudge tying events to the user's own thesis: "TCS results on Thu. Your thesis was 'pre-earnings momentum'. Your stated horizon ends Friday. Walk in with a plan." — this is coaching on *their* plan, not a view on the stock.

---

### F7 — Freemium, Trial & Billing

#### F7.1 Tier definition (P0)

| Capability | Trial (day 0–14) | Free (day 15+) | Pro |
|---|---|---|---|
| Broker connections | 1 | 1 | 2+ (all supported) |
| Trade capture + sync | ✅ | ✅ | ✅ |
| Mandatory journaling (full) | ✅ | ✅ **stays free forever** | ✅ |
| Gross P&L | ✅ | ✅ (rolling 30 days) | ✅ |
| **Charges engine + true net P&L (CNC & MTF)** | ✅ full | ❌ locked (teaser: blurred totals) | ✅ |
| MTF interest tracker + breakeven drift | ✅ | ❌ | ✅ |
| History window | full | rolling 30 days | unlimited |
| Deterministic analytics (F5.1) | ✅ | ❌ (Discipline Score teaser only) | ✅ |
| AI Weekly Digest | ✅ (max 2 in trial) | ❌ | ✅ |
| AI Post-Mortems | ✅ (max 5 in trial) | ❌ | ✅ |
| CSV/contract-note import & reconciliation | ✅ | ❌ | ✅ |
| Open-position intelligence (V1.5+) | — | ❌ | ✅ |

**Design rationale:** journaling + capture stay free forever because (a) the longitudinal journal dataset is the moat and the user's switching cost, (b) a lapsed user who keeps journaling is a warm re-conversion, (c) charging for *writing* feels hostile; charging for *insight* feels fair. The paywall sits exactly on the two wedges: cost truth and coaching.

#### F7.2 Trial mechanics (P0)

- Trial = 14 calendar days from first successful broker sync (not signup — value clock starts when data flows).
- No card required. Day-10 and day-13 value-evidence emails (personalized ₹ figures, not feature lists).
- Trial extension lever (growth experiment, off by default): +7 days for importing history or completing 5 journals.

#### F7.3 Post-trial UX (P0)

- Locked surfaces show **real blurred data** with exact unlock copy ("₹•,••• in charges tracked on your RELIANCE MTF position — unlock true P&L").
- Never lock: pending journal flow, data export (DPDP posture + trust: **your data is yours — export everything as CSV/JSON free, forever**).
- Re-trial: one 7-day re-trial allowed after 90 days lapsed (win-back).

#### F7.4 Billing (P0)

- Razorpay: UPI, cards, net-banking; UPI Autopay mandate for subscriptions (critical for India conversion).
- Plans: **Pro Monthly ₹399**, **Pro Annual ₹2,999 (₹250/mo effective, "2 months free + price-lock")** — both **GST-inclusive** consumer pricing (display one number; back out GST on the invoice). Pricing rationale in §13.
- Dunning: 3 retries over 7 days → downgrade to Free (no data loss, history re-locks beyond 30d window). GST invoice generation. Cancellation: self-serve, immediate-effect-at-period-end, exit survey (1 question).

---

### F8 — Notifications & Re-engagement

| ID | Notification | Channel | Priority |
|---|---|---|---|
| F8.1 | Pending journal reminder (T+4h, T+24h after detection; stops when done) | Push (PWA) + email | P0 |
| F8.2 | Stale broker connection (>72h) — "trades may be waiting" | Push + email | P0 |
| F8.3 | Weekly digest ready (Sunday 6 PM IST default) | Push + email | P0 |
| F8.4 | MTF interest milestones ("interest on IDEA crossed ₹1,000 / crossed 25% of unrealized gain") | Push | P1 |
| F8.5 | Trial day-10/13 value evidence; expiry; win-back day-30/90 | Email | P0 |
| F8.6 | Event radar alerts (earnings tomorrow on open position, MTF-list removal, ASM/GSM) | Push + email | P1 (V1.5) |
| F8.7 | Quiet hours (default 23:00–08:00 IST), per-category opt-outs; journal reminders are opt-out-able but default-on with friction (it's the product's spine). | — | P0 |

WhatsApp notifications (high open rates in India): P2, cost/abuse trade-off review.

---

## 9. Non-Functional Requirements

| Area | Requirement |
|---|---|
| **Security** | Broker tokens: envelope encryption (KMS), server-side only, never logged. All traffic TLS. Read-only API scopes used exclusively; **we never request order-placement permissions** where scopes allow exclusion. SOC2-lite posture from day 1 (access logs, least privilege, secrets manager). Annual VAPT before scale marketing. |
| **Privacy / DPDP** | Explicit consent at broker connect (purpose-limited); journals are sensitive personal writing — encrypted at rest, never used to train shared models, never shown to staff without ticket-scoped consent. Full export + deletion self-serve. Data residency: India region. |
| **Reliability** | Sync success ≥98% of sessions; charge computation deterministic & replayable (event-sourced fills → recompute always possible). Broker API outage = degrade gracefully with stale-data banner, never silent. |
| **Performance** | Return-visit sync + Journal Gate render <5s P90 (parallel fetch, optimistic UI). Dashboard <2s P90. |
| **Accuracy** | Charges within ±2% of contract-note actuals (G2); every figure auditable to formula + schedule version. |
| **Scalability** | V1 target: 10K MAU / 1.5K paid without re-architecture. Sync is bursty (market-hours, post-close) — queue-based workers. |
| **Browser/device** | Mobile-first responsive PWA (installable, push-capable); Chrome/Safari last 2 versions. |

---

## 10. Data Model (Conceptual)

```
User ──< BrokerAccount (broker, client_id, token_state, connection_health)
BrokerAccount ──< Fill (immutable; broker_trade_id, ts, symbol, exch, product CNC|MTF,
                        qty, price, side, source: API|CSV|INFERRED)
Fill >── TradeEvent (type: ENTRY_NEW|ENTRY_ADD|EXIT_PARTIAL|EXIT_FULL|CONVERT_*,
                     journal_required, journal_status, inferred?, retrospective?)
TradeEvent ── JournalEntry (structured fields + free text; append-only amendments;
                            low_effort_flag, edit_window_closed_at)
BrokerAccount ──< Position (symbol × product; open lots[], status)
Position ──< Lot (qty, entry fill refs, FIFO links to exit fills, allocated_charges[])
Position ──< ChargeAccrual (date, type: MTF_INTEREST|PLEDGE|..., amount, rate,
                            schedule_version, status: ESTIMATED|RECONCILED)
FeeSchedule (broker, product, effective_from, components JSON, version)
CoachArtifact (type: WEEKLY_DIGEST|POST_MORTEM|PATTERN_CARD, inputs_hash, content, cost)
Subscription (tier, trial_ends_at, razorpay refs, state)
```

Event-sourced core: fills and fee schedules are facts; positions, P&L, and charges are **derived and always recomputable** — this is what makes "reconciliation replaces estimates" and "fee schedule corrections" safe.

---

## 11. AI Architecture & Cost Model

- **Models:** digest + post-mortems on a mid-tier model (Claude Sonnet class); cheap classification/extraction (journal quality flag, emotion normalization, CSV column inference) on a small model (Haiku class). No fine-tuning in V1; user context assembled per-call from structured analytics + selected journal excerpts (not raw history dumps).
- **Determinism boundary:** all *numbers* shown to users come from the deterministic engine; the LLM **narrates and questions**, never computes P&L or states prices/targets. LLM outputs pass a compliance filter (regex + classifier) blocking recommendation-shaped sentences (see §12).
- **Cost envelope (paid user/month):** 4 digests (~6K in/1K out tokens each) + ~8 post-mortems (~3K/600) + misc classification ≈ **₹12–22/user-month** at mid-2026 pricing — <6% of ₹399 ARPU. Trial users capped (2 digests, 5 post-mortems) ⇒ trial AI COGS <₹10.
- **Privacy:** journals sent to LLM APIs under no-training/zero-retention terms; PII minimized (no client IDs, no account numbers in prompts).
- **Quality loop:** every AI artifact gets 👍/👎 + optional one-line reason; weekly internal eval set replay before prompt changes.

---

## 12. Compliance & Regulatory Posture

This section is a product requirement, not legal advice; counsel review is a launch gate.

1. **SEBI Investment Adviser / Research Analyst boundary:** Prism must not provide "advice relating to investing in, purchasing, selling securities" for consideration, nor research reports/recommendations on specific securities. **Hard product rules:** no buy/sell/hold language, no target prices, no security selection, no "you should…" about any instrument. The coach speaks about *the user's own past behavior* and *factual public events*. Compliance filter on all AI output (§11) + curated copy review on all templated surfaces. Position: Prism is a **record-keeping, analytics, and educational tool** operating on the user's own data.
2. **Broker API terms:** Kite Connect commercial app registration (platform usage approved by Zerodha; their app-review process is a launch dependency — start early); DhanHQ partner terms for multi-user usage (engage Dhan BD — they actively court fintech platforms). Both prohibit certain data redistribution — we display only the user's own data back to them; no market-data redistribution.
3. **DPDP Act 2023:** consent artifacts, purpose limitation, data principal rights (export/delete — already product features F7.3, F1.5), breach notification runbook, India data residency.
4. **GST** on subscription revenue; invoicing built into billing (F7.4).
5. **Marketing claims discipline:** charge figures marketed as estimates with published methodology; no performance-improvement guarantees ("traders who journal make more" only with citation or our own cohort data labeled as such).

---

## 13. Pricing & Packaging

### 13.1 Price points & rationale

- **Pro Monthly: ₹399/mo.** Anchors: Sensibull Pro ~₹800/mo (F&O traders, deeper pockets), TradeZella ~$29/mo (₹2,400 — irrelevant anchor but useful in marketing: "1/6th the price, built for India"), Zerodha's own ₹500/mo API price (we cost less than raw API access). One avoided mistake — a single MTF position held 30 days too long on ₹2L funded = ₹2,400 interest — pays for 6 months.
- **Pro Annual: ₹2,999/yr** (37% discount, ₹250/mo effective). Annual is the real product (habit product + annual commitment = aligned incentives). Push annual at day-13 with trial-evidence ROI math.
- **Founding member (first 500 paid):** annual at ₹1,999 lifetime-locked. Creates urgency, seeds testimonials, funds the Kite app fees trivially.

### 13.2 Unit economics sketch (steady state, per paid user/month)

| Line | ₹ |
|---|---|
| ARPU (blended monthly+annual) | ~340 |
| LLM COGS | −20 |
| Market data feed (V1.5+, amortized) | −15 |
| Infra + broker API keys (amortized) | −10 |
| Payment fees (~2%) | −7 |
| **Contribution margin** | **~₹288 (≈85%)** |

Kite Connect ₹500/mo is per **app**, not per user — negligible at scale. CAC channel hypothesis: trader YouTube/X communities + "true MTF cost calculator" as free viral tool (P1 growth asset: shareable, no-login calculator that demos the charges engine and funnels signups).

### 13.3 Conversion levers ranked

1. The blurred-real-numbers paywall (loss aversion on *their own* money).
2. Day-13 ROI email with their personal charges total.
3. MTF interest milestone alerts hitting free users as locked teasers ("interest crossed ₹•••").
4. Annual discount + founding-member scarcity.

---

## 14. Instrumentation & Analytics Plan

Event taxonomy (analytics, not exhaustive): `broker_connected`, `sync_completed {events_found, inferred_count}`, `journal_gate_shown`, `journal_completed {duration, low_effort, deferred}`, `journal_deferred`, `true_pnl_viewed {product_type}`, `methodology_opened`, `digest_opened {scroll_depth}`, `postmortem_generated {rating}`, `paywall_hit {surface}`, `trial_converted {plan, day}`, `csv_imported {rows, reconciled_events}`, `connection_stale_recovered`.

Dashboards from week 1: activation funnel (signup→connect→first sync→first journal→first true-P&L view), journal completion rate (G1), WRT (north star), trial conversion by persona/broker, charge-estimate dispute tickets, AI artifact ratings.

Weekly cohort review ritual; every feature ships with its kill/keep metric pre-registered.

---

## 15. Release Plan & Phasing

### Phase 0 — Private Alpha (Weeks 1–8) · 20–30 traders, hand-recruited
Zerodha-only, single broker. F1 (Kite), F2 (sync + holdings-diff + CSV import), F3 (journal gate, entry/exit forms), F4 (charges engine CNC+MTF, methodology page), gross/true P&L surfaces. **No payments, no AI** (digests hand-written by founder for alpha users — Wizard-of-Oz to learn the coaching voice cheaply). Exit criteria: journal completion >60%, charge accuracy ±2% on ≥50 audited positions, sync failure <5%.

### Phase 1 — Public Beta / V1 Launch (Weeks 9–16)
Dhan adapter + backfill; AI digests + post-mortems (F5.2/F5.3); deterministic analytics (F5.1); trial + paywall + Razorpay (F7); notifications (F8 P0 set); DPDP consent flows; Kite commercial app approval secured. Founding-member pricing live. Exit criteria: 8%+ trial conversion on ≥300 trials, AI artifact 👍 rate >65%, refund/dispute <1%.

### Phase 1.5 — Trust & Stickiness (Weeks 17–26)
Contract-note/ledger reconciliation (F4.5, F4.3-recon); corporate actions handling; pattern cards (F5.4); coach memory (F5.5); voice journaling (F3.6); event radar + thesis check-ins (F6 first slice); MTF interest milestone alerts; public "true MTF cost calculator" growth tool.

### Phase 2 — Expansion (Months 7–12)
Conversational coach (F5.6); fundamental snapshots (F6); third broker (by user vote — likely Groww/Upstox/AngelOne); tax-report exports; native app decision gate (only if PWA push/retention data demands it); WhatsApp notifications evaluation.

---

## 16. Risks & Mitigations

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | **Kite same-day-only tradebook** ⇒ missed trades for irregular visitors | High | High | Holdings-diff inference (F2.2) + CSV reconciliation + notification habit loop (F8.1/F8.2) driving same-day visits; honest `INFERRED` labeling |
| R2 | Charge estimates drift from actuals → trust damage | Medium | High | Versioned schedules, published methodology, reconciliation (P1), alpha-phase audit of 50+ positions, dispute SLA |
| R3 | Mandatory journaling causes churn instead of habit | Medium | High | Quick Capture ≤60s, defer-once, voice input (P1), instant truth-reward after journaling, watch guardrail metric (gate-abandon rate); if >20% abandon at gate, soften to "blocking analytics only" — **decision pre-registered, not improvised** |
| R4 | SEBI advisory-boundary breach via AI output | Low | Severe | Determinism boundary (§11), compliance filter, no-recommendation hard rules, counsel review of templates, kill-switch on AI surfaces |
| R5 | **Zerodha denies/delays multi-user compliance approval** (Kite apps are single-user by default; multi-user is discretionary, historically for exchange-approved mass platforms) or either broker changes API terms/pricing | **Medium** | **Severe** | Engage Zerodha compliance **before Phase 0 build** (Q2); read-only no-execution scope strengthens the case; Plan B pre-committed: Dhan-first launch + Zerodha via CSV-import-only mode; broker-pluggable adapter for diversification |
| R6 | Brokers ship scrip-level charges themselves | Medium (eventually) | Medium | Their incentive is weak (charges transparency sells *against* MTF revenue); our moat shifts to journal+coach longitudinal data — accelerate F5 depth |
| R7 | LLM cost spike or quality regression | Low | Medium | Template-constrained generation, caps per tier, model-agnostic prompt layer, cached artifacts |
| R8 | Trial users churn at paywall without converting (free tier too thin) | Medium | Medium | Journaling-stays-free keeps them warm; win-back re-trial; monitor lapsed-user journal activity as leading indicator and adjust free 30d window if needed |
| R9 | MTF funded-amount derivation inaccurate for some scrips | Medium | Medium | Per-broker margin tables in fee config, `≈` labeling, ledger reconciliation, user-visible "report a mismatch" |

---

## 17. Open Questions

1. **Dhan commercial/partner terms** — confirm multi-user platform usage terms and whether OAuth partner flow is grantable pre-launch (owner: founder; blocks Phase 1).
2. **Kite Connect multi-user compliance approval** — **the single largest external dependency.** Default Kite apps are single-user; multi-user requires explicit compliance-team approval (kiteconnect@zerodha.com) with product details, historically granted to exchange-approved mass platforms. Zerodha advises securing the go-ahead *before building*. Actions: (a) email compliance with the product brief + read-only scope this week; (b) ask in the same thread about the refresh-token grant (Q10); (c) if approval is slow/denied → activate Plan B: **Dhan-first launch** (partner program is designed for multi-user fintechs) + Zerodha supported via Console tradebook CSV import only (charges engine and journaling work fully on imported data; only auto-capture is lost). (owner: founder; **blocks Phase 0 for Zerodha scope**)
3. Zerodha per-scrip prescribed MTF margin source — scrape MTF-approved-securities list (haircut %) vs maintain manually? (owner: eng; Phase 0)
4. Console tradebook CSV → does it include MTF/CNC product flag reliably for all date ranges? (verify with real exports; affects F2.2.3)
5. Free-tier 30-day gross-P&L window — is 30d right, or should free P&L be current-open-positions-only? (A/B candidate post-launch; default 30d)
6. Annual-plan refund policy (pro-rata vs none after 7 days) — counsel + Razorpay norms.
7. Should `LOW_EFFORT` journal detection use the small LLM at write-time (cost) or batch nightly (delay)? (eng trade-off; default: batch)
8. PWA push reliability on iOS Safari for Indian user base — validate early; if weak, email-first cadence (affects F8 efficacy).
9. **Dhan Partner-OAuth token lifetime** — self-generated tokens are confirmed 8h–30d (user-selected), but the `expiryTime` semantics of *partner-flow* tokens are undocumented publicly. If partner tokens are short-lived (e.g., 24h), the OAuth path paradoxically gives a worse re-login cadence than a 30-day pasted token — in that case keep self-generated 30d tokens as the recommended path and use OAuth only for onboarding simplicity. Confirm with Dhan BD. (owner: founder; Phase 1 entry gate)
10. **Zerodha refresh-token grant** — outcome of the F1.2a ask during commercial app review; determines whether Zerodha background sync ever becomes possible. (owner: founder; ask at Q2 review, non-blocking)

---

## Appendices

### Appendix A — Broker Fee Schedules (launch config v1; all values verified June 2026, re-verify at build)

**Zerodha — Equity CNC**
| Component | Rate |
|---|---|
| Brokerage | ₹0 |
| STT | 0.1% buy + 0.1% sell |
| Exchange txn | NSE 0.00297% / BSE 0.00375% |
| SEBI fees | 0.0001% |
| Stamp duty | 0.015% (buy) |
| GST | 18% on (brokerage + txn + SEBI) |
| DP charge | ₹13.5 + GST per ISIN per sell day |

**Zerodha — Equity MTF** (deltas from CNC)
| Component | Rate |
|---|---|
| Brokerage | 0.3% or ₹20/order, whichever lower |
| MTF interest | 0.04%/day on funded amount, from T+1, incl. weekends/holidays |
| Pledge/unpledge | ₹15 + GST per ISIN per request (1×/ISIN/day) |
| Force square-off | ₹50 + GST per order |

**Dhan — Equity CNC**
| Component | Rate |
|---|---|
| Brokerage | ₹0 |
| Statutory (STT/txn/SEBI/stamp/GST) | same statutory rates as above |
| DP charge | per Dhan schedule (₹12.5 + GST — **verify**) |

**Dhan — Equity MTF**
| Component | Rate |
|---|---|
| Brokerage | 0.03% or ₹20/order, whichever lower |
| MTF interest | slab-based, from 0.0342%/day (~12.49% p.a.); accrued daily, posted weekly to ledger — slabs in config (**verify current slabs**) |
| Pledge/unpledge | per Dhan schedule (**verify**) |

> Fee schedules ship as versioned config with effective dates (F4.1). "Verify" items are alpha-phase tasks with contract-note audits.

### Appendix B — Journal Taxonomy (seed)

**Setup/strategy tags (user-extensible):** Breakout, Pullback to support, Earnings momentum, Post-earnings drift, Sector rotation, Mean reversion, 52w-high momentum, IPO base, News/event, Investment averaging, Dip buying, Other.
**Emotion tags:** Calm, Confident, FOMO, Anxious, Revenge (recovering a loss), Bored, Greedy, Fearful, Rushed, Hopeful.
**Idea sources:** Own analysis, Screener, News, Social media (X/YouTube/Telegram), Friend/colleague, Paid advisory, Broker app discovery.
**Exit reasons:** Target hit, Stop hit, Thesis invalidated, Better opportunity, Needed funds, Fear/discomfort, Time stop, Margin pressure (MTF), Broker square-off.

### Appendix C — Discipline Score (0–100, weekly, transparent formula)

`Score = 25·JournalTimeliness + 20·StopStatedRate + 25·PlanAdherence + 15·(1 − LowEffortRate) + 15·MTFCarryDiscipline`

- JournalTimeliness = journals completed ≤24h of detection ÷ journals due
- StopStatedRate = entries with stop-loss stated ÷ entries (CNC weight 0.5, MTF weight 1.0)
- PlanAdherence = exits self-rated "followed plan" or "deviated-better" ÷ exits (self-report, sanity-checked against stated stop/target vs actual exit; mismatch >30% triggers a coach conversation, not silent penalty)
- LowEffortRate = flagged journals ÷ journals
- MTFCarryDiscipline = 1 − (interest ₹ accrued beyond user-stated max-carry ÷ total interest ₹), floor 0
- New users: score shows "calibrating" until ≥5 journaled events. Components always shown; score never shown without its breakdown (no black-box judgment).

### Appendix D — Sample AI Weekly Digest (voice & format spec)

> **Your week, reflected** · 9–15 June
> **Patterns.** Three of your four entries this week were tagged *Breakout*, and all three journals mention "volume confirmation" — your thesis writing is getting more specific, which historically (your last 11 breakouts) coincides with your better exits. The one outlier: Tuesday's SUZLON entry, tagged *FOMO* and sourced from *social media*. Your own words: *"everyone's talking about it, can't miss this."* Your social-media-sourced trades are now 1 for 7 on true P&L.
> **Discipline.** Score 74 (+6). You stated stops on every MTF entry for the second straight week. One slip: the SUZLON journal came 41 hours late and was two lines.
> **One question.** Your IDEA position has now cost ₹1,840 in interest against a thesis with a "2–3 week" horizon — that was 5 weeks ago. What would the version of you who wrote that thesis say about the version holding it today?
> *Prism reflects your own journal and account data. It does not provide investment advice.*

### Appendix E — Known Broker API Constraints (engineering brief)

| Constraint | Detail | Product consequence |
|---|---|---|
| Kite access token | Expires daily (~6–7:30 AM IST), **including via the OAuth login flow**; `refresh_token` (long-standing read) granted only to select approved platforms | Login-on-return UX (F1.2); no background sync for Zerodha unless refresh grant lands (F1.2a) |
| Kite tradebook | Current day only; no historical endpoint | Holdings-diff inference + CSV import (F2.2) |
| Kite holdings | Includes MTF quantity split | MTF position detection ✓ |
| Kite Connect plan | ₹500/mo per app key; **single-user by default — multi-user access only via compliance-team approval** (granted to exchange-approved mass platforms: smallcase, Streak, Sensibull) | **Phase-0 entry gate** (§17 Q2, F1.1a); COGS line |
| Dhan partner program | Explicitly built for multi-user platforms ("algo platforms, fintechs, banks, PMS"); partner_id/secret from Dhan BD; self-generated per-user tokens work without partnership | Multi-tenant feasible by design; partnership improves UX, doesn't gate it |
| Kite rate limits | ~3 req/s | Sync batching |
| Dhan API | Free; self-generated tokens valid 8h–30d (user-selected); Partner OAuth consent flow available (`generate-consent` → 2FA login → `consume-consent`, returns `accessToken` + `expiryTime`); 20K req/day | Background daily sync possible (P1); partner-token lifetime TBC (§17 Q9) |
| Dhan trade history | Historical endpoint available | Clean backfill; 6-month window on connect |
| Dhan MTF | Positions/holdings expose MTF product | Scrip-level MTF tracking ✓ |
| Neither broker | No scrip-level charge/interest attribution API | The product's reason to exist (F4) |

---

### Changelog

- **v1.3 (10 Jun 2026)** — multi-tenant feasibility hardened: Kite Connect apps are single-user by default; multi-user requires Zerodha compliance approval, re-classified as a **Phase-0 entry gate** with pre-build outreach and a pre-committed Plan B (Dhan-first + Zerodha CSV-only mode) (F1.1a, Q2, R5, Appendix E). Dhan multi-tenancy confirmed feasible by design via partner program, with per-user self-tokens as a no-partnership fallback.
- **v1.2 (10 Jun 2026)** — OAuth clarifications: documented that Kite Connect's login flow is the OAuth-equivalent and daily token expiry applies regardless of auth method (F1.1/F1.2); added refresh-token grant ask as explicit upside path (F1.2a, Q10); promoted Dhan Partner OAuth consent flow to primary P1 path with self-generated 30d token as P0 fallback (F1.3); confirmed Dhan self-token validity 8h–30d; new Q9 on partner-token lifetime.
- **v1.1 (10 Jun 2026)** — self-review pass: added empty-portfolio onboarding state and pre-Prism P&L baseline rule (J1); added ambiguity rule for holdings-diff when both buys and sells occur in a gap (F2.2); GST-inclusive pricing clarified (F7.4); Dhan token-validity verification added as a Phase-1 entry gate (Q9).
- **v1.0 (10 Jun 2026)** — initial full draft after scoping decisions: API-based capture, computed-estimate charges engine, structured journaling + periodic AI in V1, 14-day full trial with journaling free forever.

*End of PRD v1.3*
