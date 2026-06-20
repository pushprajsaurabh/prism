# Prism Design System — MASTER

**Product:** Prism · AI Trade Journaling & Coaching  
**Target users:** Indian equity swing traders (CNC + MTF), Zerodha & Dhan  
**Layout target:** Mobile-first, 375–430px wide. Built as a React/Vite prototype; intended to port to React Native.  
**Design theme:** Modern Dark (Cinema Mobile) — deep, premium, precision-tool feel. Not "fintech blue". Not crypto neon. Closer to Bloomberg Terminal meets iOS Settings dark mode.

---

## 1. Design Principles

| # | Principle | What it means in Prism |
|---|-----------|------------------------|
| 1 | **Financial truth first** | Numbers are always tabular-mono. P&L colors are never decorative — green means money made, red means money lost, amber means cost accruing. |
| 2 | **No noise** | Every element earns its place. No decorative gradients, no confetti animations, no emoji as structure. |
| 3 | **Behavioral spine** | The Journal Gate is the only blocking flow. Everything else is non-blocking. Design must not undermine this. |
| 4 | **SEBI boundary** | Zero buy/sell/target language in UI copy or visual patterns. Prism is a mirror, not an advisor. |
| 5 | **React Native ready** | All spacing in multiples of 4 (maps to RN's 4dp grid). No CSS-only tricks that have no RN equivalent without a comment explaining the workaround. |

---

## 2. Color System

All tokens live in `tailwind.config.js`. Use the token name, never raw hex in components.

### 2.1 Canvas (surfaces — darkest to lightest)

| Token | Hex | Usage |
|-------|-----|-------|
| `canvas` | `#080a0e` | App background, body |
| `canvas-card` | `#0f1218` | All Card surfaces, bottom sheets |
| `canvas-raised` | `#161b24` | Inline input fields, pill backgrounds |
| `canvas-elevated` | `#1d2330` | Segment controls, disabled states, secondary button bg |

**Elevation rule:** Use the next level up to create depth — never jump two levels. `canvas` → `canvas-card` → `canvas-raised` → `canvas-elevated`.

### 2.2 Ink (text)

| Token | Hex | Usage |
|-------|-----|-------|
| `ink` | `#edf0f7` | Primary headings, important values |
| `ink-soft` | `#b0bfdb` | Body text, descriptions |
| `ink-muted` | `#68788f` | Labels, secondary metadata, section titles |
| `ink-subtle` | `#3d4a5e` | Timestamps, tertiary info, placeholder |

**Text hierarchy rule:** Headings → `text-ink`. Body → `text-ink-soft`. Labels/meta → `text-ink-muted`. Timestamps/footnotes → `text-ink-subtle`.

### 2.3 Brand (indigo — identity)

| Token | Value | Usage |
|-------|-------|-------|
| `brand` | `#6366f1` | Primary buttons, active icons, progress bars, brand marks |
| `brand-soft` | `#818cf8` | Links, icon fills, badge text, secondary brand accents |
| `brand-dim` | `#4f46e5` | Button hover/active state |
| `brand-glow` | `rgba(99,102,241,0.15)` | Badge background for brand tone |

### 2.4 Semantic (financial meaning — never decorative)

| Token | Hex | Muted token | Meaning |
|-------|-----|------------|---------|
| `pos` | `#22c55e` | `pos-muted` = `rgba(34,197,94,0.12)` | Profitable P&L, connected status, success |
| `neg` | `#ef4444` | `neg-muted` = `rgba(239,68,68,0.12)` | Loss P&L, errors, destructive actions |
| `warn` | `#f59e0b` | `warn-muted` = `rgba(245,158,11,0.12)` | MTF interest accruing, re-login needed, pending journals, caution |

**Rule:** Never use `pos`/`neg` for anything other than money or status. Never use these colors for decorative purposes.

### 2.5 Borders

| Token | Hex | Usage |
|-------|-----|-------|
| `line` | `#1e2535` | Default border on all cards, dividers, inputs |
| `line-subtle` | `#141a24` | Hairline separators inside cards (rarely needed) |

### 2.6 Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-card` | `0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.6)` | All cards |
| `shadow-card-hover` | `0 4px 16px rgba(0,0,0,0.5)` | Cards on hover (web) |
| `shadow-glow` | `0 0 20px rgba(99,102,241,0.25)` | Primary CTA button |
| `shadow-glow-pos` | `0 0 16px rgba(34,197,94,0.2)` | Success confirmation states |
| `shadow-glow-neg` | `0 0 16px rgba(239,68,68,0.2)` | Error/loss states |

---

## 3. Typography

### 3.1 Font stacks

| Role | Font | Fallback | CSS token |
|------|------|----------|-----------|
| UI / Body | **Inter** | system-ui, sans-serif | `font-sans` |
| Financial numbers | **JetBrains Mono** | ui-monospace, monospace | `font-mono` |

**Why JetBrains Mono for numbers:** Tabular numerals + monospaced width means P&L columns never shift. "Financial truth feel."

**React Native port:** Use `Inter` (from `expo-google-fonts/inter`) + `JetBrains Mono` (or `SpaceMono` as fallback). Apply `fontVariant: ['tabular-nums']` to all number Text components.

### 3.2 Type scale

| Size class | px | Usage |
|------------|----|-------|
| `text-[10px]` | 10 | Badge text, section title labels |
| `text-[11px]` | 11 | Metadata, timestamps, footnotes, sub-labels |
| `text-xs` | 12 | Secondary body, small buttons |
| `text-sm` | 14 | Primary body, form labels, card descriptions |
| `text-base` | 16 | (rarely used directly) |
| `text-lg` | 18 | Sheet titles |
| `text-xl` | 20 | Page headings (`h1` on most screens) |
| `text-2xl` | 24 | Onboarding hero headings |
| `text-3xl` | 30 | Dashboard discipline score |
| `text-4xl` | 36 | Dashboard P&L hero number |

**Page heading rule:** Use `text-xl font-bold text-ink` for `h1` on in-app screens (Home, Trades, Coach, Account). Reserve `text-2xl`/`text-3xl` for onboarding.

### 3.3 Financial numbers

Any monetary value, quantity, price, or percentage must use the `.tabular` utility class:

```css
/* src/index.css */
.tabular {
  font-variant-numeric: tabular-nums;
  font-family: JetBrains Mono, ...;
}
```

**React Native:** `style={{ fontFamily: 'JetBrainsMono_400Regular', fontVariant: ['tabular-nums'] }}`

---

## 4. Spacing

**Base unit: 4px.** All spacing uses Tailwind's default 4px grid. Do not use arbitrary pixel values.

| Tailwind | px | RN | Use |
|----------|----|----|-----|
| `gap-1` / `p-1` | 4 | 4 | Icon-to-text gaps, badge padding |
| `gap-2` / `p-2` | 8 | 8 | Tight component internals |
| `gap-3` / `p-3` | 12 | 12 | Card internal spacing |
| `gap-4` / `p-4` | 16 | 16 | Card padding (default), section gaps |
| `gap-5` / `p-5` | 20 | 20 | Sheet padding |
| `gap-6` / `p-6` | 24 | 24 | Onboarding screen padding |
| `mt-6` | 24 | 24 | Section title top margin |
| `pb-8` | 32 | 32 | Screen bottom padding (above nav) |

**Touch target minimum:** All interactive elements must have a minimum tap area of 44×44pt. Use `h-11 w-11` (44px) for icon-only buttons. Extend hit area with padding rather than enlarging the visual.

---

## 5. Border Radius

| Tailwind | px | Used on |
|----------|----|---------|
| `rounded-md` | 6 | Badges |
| `rounded-lg` | 8 | Menu rows, small chips |
| `rounded-xl` | 12 | Inputs, buttons, segment controls, inner containers |
| `rounded-2xl` | 16 | Cards (default) |
| `rounded-3xl` | 24 | Bottom sheet top corners, FAB |
| `rounded-full` | 9999 | Pills, dots, toggle thumbs, status indicators |

---

## 6. Layout

### 6.1 App frame

The entire app lives inside a `max-w-md` (448px) centered column:

```css
.app-frame {
  margin: 0 auto;
  width: 100%;
  max-width: 28rem; /* 448px */
  min-height: 100svh;
  position: relative;
}
```

**React Native equivalent:** Use a `<View style={{ flex: 1 }}>` — full width on mobile. The `max-w-md` constraint is web-only to simulate the phone frame.

### 6.2 Safe areas

Bottom navigation and any fixed-bottom CTAs must respect the device's home indicator:

```css
.pb-safe {
  padding-bottom: max(1.5rem, env(safe-area-inset-bottom));
}
```

**React Native:** Wrap the bottom nav and screen roots in `<SafeAreaView>` from `react-native-safe-area-context`. Use `useSafeAreaInsets()` for fine-grained control.

### 6.3 Bottom nav height

The bottom nav is approximately **64px + safe area**. All scrollable content gets `pb-20` (80px) to clear it. Use `pb-24` (96px) on screens with the FAB visible.

### 6.4 Horizontal padding

All screen content uses `px-4` (16px) side padding. Never go below 12px on mobile.

---

## 7. Components

### 7.1 Card

**File:** `src/components/ui.tsx`

```tsx
<Card>                          // default: canvas-card bg, line border
<Card accent="brand">           // indigo tint border + very subtle bg
<Card accent="pos">             // green tint
<Card accent="neg">             // red tint
<Card accent="warn">            // amber tint
<Card onClick={fn}>             // adds cursor-pointer, active:scale-[0.975], focus-ring
```

**Anatomy:**
- Background: `bg-canvas-card`
- Border: `border border-line` (or accent variant)
- Radius: `rounded-2xl`
- Padding: `p-4`
- Shadow: `shadow-card`
- Press: `active:scale-[0.975] transition-transform duration-100`

**Do:** Use `accent` prop instead of overriding border colors with `className`. Use `onClick` for the entire card tap — never nest a `<button>` inside `<Card onClick>`.

**Don't:** Use cards as decorative wrappers with no real content hierarchy. Don't stack more than 3 levels of canvas depth inside a card.

**React Native equivalent:**
```tsx
<Pressable
  style={({ pressed }) => [
    styles.card,
    pressed && { transform: [{ scale: 0.975 }] }
  ]}
>
  {children}
</Pressable>

// styles.card:
{
  backgroundColor: '#0f1218',
  borderRadius: 16,
  borderWidth: 1,
  borderColor: '#1e2535',
  padding: 16,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.5,
  shadowRadius: 2,
  elevation: 2,
}
```

---

### 7.2 Button

**File:** `src/components/ui.tsx`

| Variant | Use case | Visual |
|---------|----------|--------|
| `primary` (default) | Main CTA per screen | Indigo fill, glow shadow |
| `secondary` | Secondary actions | Elevated bg, line border |
| `ghost` | Tertiary, inline links | Text only, no border |
| `danger` | Destructive actions | Red-tinted bg + border |

| Size | Padding | Font | Use |
|------|---------|------|-----|
| `md` (default) | `px-4 py-3` | `text-sm` | Full-width CTAs, primary actions |
| `sm` | `px-3 py-2` | `text-xs` | Secondary inline actions |

**Rules:**
- Each screen has at most **one `primary` button visible at a time**.
- Full-width CTAs always use `full` prop: `<Button full>`.
- Never disable a button without explaining why (use helper text or change the label).
- Primary button gets `shadow-glow` automatically.

**React Native equivalent:**
```tsx
<Pressable
  style={({ pressed }) => [
    styles.btnPrimary,
    pressed && { opacity: 0.85, transform: [{ scale: 0.975 }] }
  ]}
>
  <Text style={styles.btnText}>{label}</Text>
</Pressable>
```

---

### 7.3 Badge

| Tone | Background | Text | Border | When to use |
|------|-----------|------|--------|-------------|
| `neutral` | `canvas-elevated` | `ink-muted` | `line` | Product type (CNC), generic labels |
| `brand` | `brand-glow` | `brand-soft` | `brand/20` | Trial status, Pro label, coaching |
| `pos` | `pos-muted` | `pos` | `pos/20` | Profit indicator, connected |
| `neg` | `neg-muted` | `neg` | `neg/20` | Loss, error, social-media-sourced |
| `warn` / `mtf` | `warn-muted` | `warn` | `warn/20` | MTF product, re-login needed, pending |

**Typography:** `text-[10px] font-semibold uppercase tracking-wider`  
**Radius:** `rounded-md` (6px)

---

### 7.4 Sheet (bottom drawer)

Used for: QuickThesisSheet, AddTradeFlow, ChargeBreakdownSheet, broker explainer, checkout.

**Anatomy:**
- Scrim: `bg-black/70 backdrop-blur-sm` (70% black + blur)
- Panel: `bg-canvas-card rounded-t-3xl border-t border-x border-line/60`
- Max height: `max-h-[90vh] overflow-y-auto`
- Handle: `h-1 w-10 rounded-full bg-line` (centered at top)
- Entry animation: `animate-slideUp` (22ms spring)
- Dismiss: tap scrim or swipe down

**Rule:** Never use a Sheet for primary navigation (back/forward flow). Sheets are for contextual overlays only.

---

### 7.5 ProgressDots

Used in onboarding to show stage position. States:

- **Past:** `w-2 bg-brand/40` — completed steps fade
- **Current:** `w-8 bg-brand` — active step is wider
- **Future:** `w-2 bg-line` — not yet reached

---

### 7.6 PillGroup

Multi-select or single-select chip group. Used for: product type (CNC/MTF), strategy tags, idea sources, emotion tags.

- **Inactive:** `bg-canvas-elevated border-line text-ink-muted`
- **Active:** `bg-brand/15 border-brand/50 text-brand-soft`
- Radius: `rounded-full`

---

### 7.7 SectionTitle

Standardised section label above content groups:

```tsx
<SectionTitle>Open positions</SectionTitle>
<SectionTitle action={<Link>All →</Link>}>Open positions</SectionTitle>
```

Typography: `text-[11px] font-semibold uppercase tracking-widest text-ink-muted`  
Margin: `mt-6 mb-3`

---

### 7.8 Prism Logo Mark

The logo is always an inline SVG (never unicode `◭`):

```tsx
<svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
  <polygon points="11,2 20,18 2,18" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinejoin="round" />
  <line x1="11" y1="2" x2="11" y2="18" stroke="#818cf8" strokeWidth="1.5" opacity="0.6" />
  <line x1="11" y1="18" x2="6" y2="10" stroke="#818cf8" strokeWidth="1" opacity="0.4" />
</svg>
```

The two internal lines represent a light ray being refracted through the prism — the core product metaphor (revealing hidden truth).

---

## 8. Icon System

**Library:** `lucide-react` (web) → `lucide-react-native` (RN port — 1:1 API)  
**Never use:** emoji as icons, unicode symbols (◇ ⇄ ✦ ◉), image-based icons.

### 8.1 Icon sizing

| Context | Size | strokeWidth |
|---------|------|-------------|
| Bottom nav (inactive) | 22px | 1.75 |
| Bottom nav (active) | 22px | 2.5 |
| Inline with text | 14–16px | 1.75 |
| Button prefix icon | 13–14px | 2–2.5 |
| Status indicator | 11–13px | 2–2.5 |
| Feature/empty state | 18–26px | 1.5–1.75 |

### 8.2 Icon assignments

| Location | Icon | Notes |
|----------|------|-------|
| Home tab | `LayoutDashboard` | |
| Trades tab | `ArrowLeftRight` | |
| Coach tab | `Sparkles` | |
| Account tab | `CircleUser` | |
| Add trade FAB | `Plus` | `strokeWidth={2.5}` |
| Broker connected | `Wifi` | `text-pos` |
| Broker re-login | `RotateCcw` | `text-warn` |
| No broker | `WifiOff` | `text-ink-muted` |
| Lock / paywall | `Lock` | `text-brand-soft` |
| Success / done | Inline SVG check `<polyline points="20 6 9 17 4 12"/>` | `stroke` matches context |
| Thesis missing | `PenLine` | `text-brand-soft` |
| Thesis prompt | `PenLine` | |
| Warning / review | `AlertTriangle` | `text-warn` |
| Coach AI | `Sparkles` | `text-brand-soft` |
| Edge analysis | `Compass` | |
| Strategy stats | `BarChart3` | |
| Charges | `Wallet` | |
| Post-mortem | `SearchCode` | |
| Download / export | `Download` | |
| Broker link | `Link2` | |
| Notifications | `Bell` | |
| Methodology | `FileText` | |
| Reset | `Trash2` | `text-neg` |
| Broker healthy | `CheckCircle2` | `text-pos` |
| Broker error | `AlertCircle` | `text-warn` |
| Founding member | `Gem` | `text-brand-soft` |
| Re-sync | `RefreshCw` | |
| Back button | `ChevronLeft` | |
| External link | `ExternalLink` | |
| Feedback up | `ThumbsUp` | |
| Feedback down | `ThumbsDown` | |
| Pro features check | `Check` | `text-pos`, `strokeWidth={2.5}` |
| Pending journal dot | `Clock` | `text-warn`, 10–12px |
| Peek positions | `Eye` | `text-brand-soft` |
| Defer journal | `Clock` | `text-ink-muted` |
| Closed trade success | `CheckCircle` | `text-pos` |

### 8.3 Icon in button rule

When placing an icon before button text, use `size={13-14}` with `className="inline mr-1.5 -mt-0.5"` to optically align with the text baseline:

```tsx
<Button full>
  <Plus size={14} className="inline mr-1.5 -mt-0.5" />
  Log a trade
</Button>
```

---

## 9. Animation & Motion

**Easing:** `cubic-bezier(0.16, 1, 0.3, 1)` — a spring-like ease-out. Used for all entrances.  
**Principle:** Motion conveys hierarchy and cause/effect. Nothing animates purely for decoration.

| Animation | Duration | Easing | Usage |
|-----------|----------|--------|-------|
| `slideUp` | 220ms | spring `(0.16,1,0.3,1)` | Bottom sheets entering |
| `fadeIn` | 180ms | `ease-out` | Content appearing after load |
| `scaleIn` | 180ms | spring `(0.16,1,0.3,1)` | Modals, success states |
| `shimmer` | 1.4s | `linear` infinite | Skeleton loading |
| Press scale | 100ms | — | `active:scale-[0.975]` on cards + buttons |

**Reduced motion:** All animations are suppressed when `prefers-reduced-motion: reduce` is active. The `.pressable`, `.animate-shimmer`, `.animate-slideUp`, `.animate-fadeIn` classes are all no-ops in reduced-motion context.

**React Native port:**
```js
// Spring-like entrance (react-native-reanimated)
withSpring(0, { damping: 20, stiffness: 90 })

// Press feedback
withTiming(0.975, { duration: 100, easing: Easing.out(Easing.quad) })
```

---

## 10. Special Utility Classes

These live in `src/index.css` and have no Tailwind equivalent. In React Native, implement them directly in StyleSheet.

| Class | Effect | RN equivalent |
|-------|--------|---------------|
| `.tabular` | `font-variant-numeric: tabular-nums` + JetBrains Mono | `fontFamily: 'JetBrainsMono', fontVariant: ['tabular-nums']` |
| `.blurred` | `filter: blur(6px)` + no interaction | Custom `BlurView` with `pointerEvents="none"` |
| `.skeleton` | Shimmer gradient animation | `Animated` + `LinearGradient` shimmer |
| `.no-scrollbar` | Hide native scrollbar | RN ScrollView hides scrollbar by default |
| `.pressable` | `active:scale-[0.975] transition` | `Pressable` with `style` callback |
| `.focus-ring` | 2px brand ring on `:focus-visible` | Native accessibility focus (automatic in RN) |
| `.pb-safe` | `max(1.5rem, env(safe-area-inset-bottom))` | `useSafeAreaInsets().bottom` |
| `.gradient-border` | Pseudo-element gradient border | `LinearGradient` wrapper with `borderRadius` |
| `.app-frame` | `max-w-md mx-auto` phone frame | Not needed in RN (full-screen by default) |

---

## 11. Financial Display Patterns

These are Prism-specific conventions for presenting trading data.

### 11.1 P&L colors

Always use the `pnlColor()` utility from `src/lib/format.ts`:

```ts
pnlColor(value)  // → 'text-pos' | 'text-neg' | 'text-ink-muted'
// Positive → green, negative → red, zero → muted
```

Never hardcode `text-green-500` or `text-red-500` — always go through `pnlColor()` so the semantic meaning stays consistent.

### 11.2 Currency formatting

Use `inr()` from `src/lib/format.ts`:

```ts
inr(value)                    // → "₹1,24,500"
inr(value, { sign: true })    // → "+₹1,24,500" or "−₹3,200"
inr(value, { decimals: 1 })   // → "₹1,524.8"
inrShort(value)               // → "₹1.2L" or "₹45k"
```

**Indian number system:** Use `en-IN` locale — lakhs, not millions.

### 11.3 MTF interest display

MTF interest is the product's wedge feature. Always highlight it:
- Use `text-warn` for the per-day interest rate
- Show it inline in position rows: `₹{rate}/d`
- On the True Cost Card: show the accrued total + daily rate
- On the Coach charges chart: MTF bar uses `bg-warn` (amber), not `bg-brand`

### 11.4 The "~" estimate affordance

Any figure computed by the charges engine (not confirmed via broker import) must show the `≈` symbol via `<EstimateTag onClick={openMethodology} />`. This is a SEBI-adjacent trust signal.

### 11.5 Blurred paywall pattern

Free-tier users see real numbers blurred, not fake numbers:

```tsx
<p className="tabular text-sm font-bold blurred text-pos">+₹1,240</p>
```

The blur is 6px (`filter: blur(6px)`). `user-select: none; pointer-events: none` prevent copy-paste of the blurred value.

---

## 12. Navigation Structure

```
/                   → Onboarding (if not complete) or redirect to /app
/app                → Home (Dashboard)
/app/trades         → Trades (Open / Closed tabs)
/app/coach          → Coach hub
/app/account        → Account / You
/app/position/:id   → Position Detail (tapped from Home or Trades)
/journal            → Journal Gate (full-screen blocking overlay)
/upgrade            → Upgrade / billing (standalone, no bottom nav)
/methodology        → Charges methodology (standalone)
/import             → Tradebook import (standalone)
/connect            → Connect broker (standalone)
```

**Bottom tab nav:** 4 items — Home, Trades, Coach, You. Max 5 per design system rules; we have 4.  
**Active state:** Top-edge 2px brand bar + icon `strokeWidth` increases to 2.5 + `text-brand-soft`.  
**Pending badge:** A 8px amber dot on the Home icon when `pendingGateEvents.length > 0`.

### Bottom nav React Native port

```tsx
// Use @react-navigation/bottom-tabs or Expo Router tabs
// Tab icons: lucide-react-native
// Active: strokeWidth 2.5, color '#818cf8'
// Inactive: strokeWidth 1.75, color '#68788f'
// Tab bar background: '#0f1218' with borderTopColor: '#1e2535'
// Tab bar padding bottom: insets.bottom || 8
```

---

## 13. Screen Layout Template

Every in-app screen follows this structure:

```tsx
<div className="pb-6">
  {/* Page heading */}
  <h1 className="text-xl font-bold mt-1 text-ink">Screen Name</h1>

  {/* Optional subtitle */}
  <p className="text-ink-muted text-sm mt-1">...</p>

  {/* Section */}
  <SectionTitle>Section label</SectionTitle>
  <div className="space-y-2">
    {/* Cards */}
  </div>

  {/* Footer note */}
  <p className="text-center text-[11px] text-ink-subtle mt-8">...</p>
</div>
```

---

## 14. Onboarding Flow

**Route:** `welcome → profile → connect → syncing → aha → retro → /app`

**Frame:** `app-frame min-h-screen flex flex-col`. Steps fill the column with `flex-1` for the content area and a pinned CTA at the bottom.

**Progress indicator:** `<ProgressDots>` — shows past/current/future states visually. Hidden on `welcome` and `syncing` steps.

**Aha moment (J1.4):** The `AhaStep` is the product's core value demonstration. It always shows the `TrueCostCard` of the highest-impact position (MTF preferred). This step must not be skippable.

---

## 15. Journal Gate

The gate is the **only blocking flow** in the app. A pending gate event (`pendingGateEvents.length > 0`) routes the user to `/journal` instead of `/app` on every return visit.

**Visual language:**
- Progress bar segments above the form (one segment per pending event)
- Past segments: `bg-brand/40`, current: `bg-brand`, future: `bg-line`
- "Defer 24h" is a text button (clock icon), not a prominent button — it should be accessible but not tempting
- "Peek positions" lets users see their open True Cost Cards without abandoning the journal

**Mercy rules (do not remove):**
1. Defer once per event (24h)
2. Manual trade events (`manual:true`) journal inline in the AddTradeFlow and are excluded from `pendingGateEvents`
3. Retrospective events get a `Badge tone="warn">Retrospective` label — the copy changes to reflect they're from memory

---

## 16. Paywall / Gating Patterns

**Tier logic:** `src/lib/entitlements.ts`  
**Tiers:** `trial` (14 days, full access) → `free` (journaling + capture only) → `pro` (everything)

| Surface | Free | Trial | Pro |
|---------|------|-------|-----|
| True P&L / charges | Blurred number + lock | Full | Full |
| Analytics (Coach charts) | Blurred locked card | Full | Full |
| AI Weekly Digest | Blurred locked card | Full | Full |
| History > 30 days | Hidden + upgrade prompt | Full | Full |
| 2nd broker | Dashed border + lock | 1 broker | 2 brokers |
| Journal / capture | Full | Full | Full |

**Locked card pattern:**
```tsx
<Card onClick={onUpgrade}>
  <p className="text-sm blurred mb-3">{previewText}</p>
  <div className="flex items-center justify-between">
    <Badge tone="brand">Pro</Badge>
    <span className="flex items-center gap-1.5 text-sm text-brand-soft font-semibold">
      <Lock size={12} />
      Unlock →
    </span>
  </div>
</Card>
```

---

## 17. Accessibility Checklist

- [ ] All interactive elements have `focus-ring` (`:focus-visible` 2px brand ring)
- [ ] All icon-only buttons have `aria-label`
- [ ] Cards with `onClick` have `role="button"` and `tabIndex={0}` with `onKeyDown` (Enter/Space)
- [ ] Toggle switches have `role="switch" aria-checked={on}`
- [ ] Color is never the only signal — P&L also uses `+`/`−` signs and `text-pos`/`text-neg`
- [ ] Blurred paywall numbers have `user-select: none; pointer-events: none`
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Minimum touch target 44×44px for all interactive elements
- [ ] Contrast: `ink` on `canvas-card` ≥ 7:1 (AAA) · `ink-muted` on `canvas-card` ≥ 4.5:1 (AA)

---

## 18. React Native Port Quick Reference

| Web pattern | React Native equivalent |
|-------------|------------------------|
| `max-w-md mx-auto` app frame | Remove — RN is full-screen by default |
| `backdrop-blur-md` on header/nav | `expo-blur` `<BlurView intensity={20} tint="dark">` |
| `env(safe-area-inset-bottom)` | `useSafeAreaInsets().bottom` |
| `active:scale-[0.975]` | `Pressable` with `style={({ pressed }) => pressed && { transform: [{ scale: 0.975 }] }}` |
| `lucide-react` | `lucide-react-native` (drop-in replacement) |
| `font-mono` + `.tabular` | `fontFamily: 'JetBrainsMono_400Regular'` + `fontVariant: ['tabular-nums']` |
| `animate-slideUp` sheet | `react-native-reanimated` bottom sheet (or `@gorhom/bottom-sheet`) |
| `filter: blur(6px)` blurred paywall | `expo-blur` `<BlurView>` overlay with `pointerEvents="none"` |
| `<input type="number">` | `<TextInput keyboardType="numeric">` |
| `<input type="date">` | `@react-native-community/datetimepicker` |
| `<textarea>` | `<TextInput multiline numberOfLines={4}>` |
| `overflow-y-auto no-scrollbar` | `<ScrollView showsVerticalScrollIndicator={false}>` |
| `bg-black/70 backdrop-blur-sm` scrim | `<Modal transparent>` + `<View style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>` |
| CSS `@keyframes shimmer` skeleton | `Animated.loop` + `LinearGradient` |
| `href` / react-router | `expo-router` or `@react-navigation/native` |

---

## 19. File Map

```
src/
├── components/
│   ├── ui.tsx              ← All shared primitives (Card, Button, Badge, Sheet, ...)
│   ├── AppShell.tsx        ← Header + bottom nav + providers
│   ├── TrueCostCard.tsx    ← Signature surface: gross → charges → true P&L
│   └── ChargeBreakdownSheet.tsx
├── index.css               ← Global tokens, utility classes, animations
└── ...

tailwind.config.js          ← Color tokens, font stacks, shadows, keyframes

design-system/
└── MASTER.md               ← This file
```

---

*Last updated: 2026-06-17 · Design by Claude Code · Stack: React + Vite + TypeScript + Tailwind v3*
