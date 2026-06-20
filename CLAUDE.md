# Prism — Claude Code Instructions

## Design system (MANDATORY)

Before writing, editing, or reviewing any UI component, screen, or flow:

1. Read `design-system/MASTER.md` in full.
2. Apply its tokens, patterns, and constraints exactly — do not invent new colors, spacing values, radius values, or component variants.
3. If a new pattern is genuinely needed that isn't in the design system, propose it first and update `design-system/MASTER.md` after agreement.

This applies to: new screens, new components, revamps, bug fixes that touch layout or style, and any task that changes how something looks or behaves.

## Stack

- React 18 + Vite + TypeScript + Tailwind v3
- Icons: `lucide-react` only — no emoji, no unicode symbols as icons
- State: Context (`src/state/store.tsx`) — no Redux, no Zustand
- Routing: react-router-dom v6

## Project-specific rules

- **No buy/sell/target language** anywhere in UI copy. Prism is read-only. This is a hard SEBI compliance line.
- **Financial numbers** must use the `.tabular` CSS class and `inr()` / `pnlColor()` from `src/lib/format.ts`.
- **Paywall gating** must go through `entitlements()` from `src/lib/entitlements.ts` — never hardcode tier checks.
- **Charges/P&L computation** must go through `src/lib/charges.ts` — never reimplement fee logic inline.
- **No real backend** — `src/api/index.ts` holds placeholder stubs. Do not add real network calls.
- Manual trade events (`manual: true`) must never appear in `pendingGateEvents` — they journal inline.

## Code style

- No comments unless the WHY is non-obvious.
- No new files unless the feature genuinely warrants it — prefer extending existing files.
- Keep components co-located with their feature folder (`src/features/<feature>/`).
- Shared primitives only go in `src/components/ui.tsx` if they are used by 3+ features.
