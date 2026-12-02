# The Ledger: UI Specification

> Companion to `plan.md`. This file is the single source of truth for how the product looks and moves.
> Put it in the repo at `docs/ui.md`. Palette: **Ink Navy + Pearl White + Electric Coral** (from the shared palette screenshots; the logo already uses it).

---

## 1. Design idea in one paragraph

FlowFinance is a **finance** product and its name is about **flow**. So the interface is an **accountant's working ledger** (paper, ink, ruled lines, tabular numbers) where the funnel is drawn as a **river**, and every **leak** is marked with a coral drop (the same drop as in the logo). It should feel calm, precise and trustworthy, not like a generic SaaS dashboard.

**Three rules that keep it distinctive:**
1. **Navy is the ink and the flow.** Everything normal is navy on pearl.
2. **Coral means a leak, an error, or something that needs attention. Nothing else.** Never decoration.
3. **Numbers are the hero.** Tabular mono figures, right-aligned, Indian number format.

---

## 2. Color tokens

Light mode is the default ("ledger paper"). Dark mode inverts the same palette.

```css
/* src/styles/tokens.css */
:root {
  --bg:        #F4F1EA;                     /* Pearl White: the paper */
  --surface:   #FBF9F4;                     /* raised panels (derived) */
  --surface-2: #EDE9DF;                     /* inset/hover areas (derived) */
  --ink:       #141B2D;                     /* Ink Navy: text, flow */
  --muted:     rgba(20, 27, 45, 0.62);      /* secondary text */
  --faint:     rgba(20, 27, 45, 0.38);      /* placeholders, disabled */
  --rule:      rgba(20, 27, 45, 0.14);      /* ledger lines, borders */
  --accent:    #141B2D;                     /* primary actions, flow streams */
  --positive:  #141B2D;                     /* gains: navy + ▲ icon (no 4th color) */
  --leak:      #FF5A4E;                     /* Electric Coral: fills/strokes only */
  --leak-text: #B8322A;                     /* coral for TEXT on paper (derived) */
  --focus:     #141B2D;                     /* focus ring */
}

[data-theme="dark"] {
  --bg:        #141B2D;
  --surface:   #1B2438;                     /* derived */
  --surface-2: #232E47;                     /* derived */
  --ink:       #F4F1EA;
  --muted:     rgba(244, 241, 234, 0.62);
  --faint:     rgba(244, 241, 234, 0.38);
  --rule:      rgba(244, 241, 234, 0.14);
  --accent:    #F4F1EA;
  --positive:  #F4F1EA;
  --leak:      #FF5A4E;
  --leak-text: #FF5A4E;
  --focus:     #F4F1EA;
}
```

**Contrast (approximate, verify with a checker when building):**

| Pair | Ratio | Use |
|---|---|---|
| Navy on Pearl | about 15 : 1 | all body text |
| Pearl on Navy (dark mode) | about 15 : 1 | all body text |
| Coral on Navy | about 5.6 : 1 | coral text is fine in dark mode |
| Coral on Pearl | about 2.7 : 1 | **too low for text.** Use coral only for fills, strokes and icons on paper; use `--leak-text` for text |

**Do not** use pure `#000` or `#FFF`. Do not add a green or any fourth hue. The restraint is the identity.

**Tailwind (v4, CSS-first):**
```css
@import "tailwindcss";
@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-surface-2: var(--surface-2);
  --color-ink: var(--ink);
  --color-muted: var(--muted);
  --color-faint: var(--faint);
  --color-rule: var(--rule);
  --color-accent: var(--accent);
  --color-leak: var(--leak);
  --color-leak-text: var(--leak-text);
}
```
Then use `bg-bg text-ink border-rule`. (If you end up on Tailwind v3, map the same names in `tailwind.config.ts`.)

---

## 3. Typography

Loaded with `next/font` (self-hosted, no layout shift). Always give fallbacks.

| Role | Font | Fallback | Why |
|---|---|---|---|
| Headings and large numerals | **Fraunces** (variable serif) | Georgia, serif | A warm editorial serif gives the "ledger book" feel and avoids the generic SaaS look |
| UI text | **DM Sans** | system-ui, sans-serif | Clean, readable at small sizes |
| Figures, tables, labels | **IBM Plex Mono** | ui-monospace, monospace | Tabular numerals line up in columns |

**Scale (rem):** 0.75 / 0.875 / 1 / 1.125 / 1.5 / 2 / 3 / 4.5 (hero numbers).
**Rules:**
- Body 16 px minimum on mobile inputs (prevents iOS zoom).
- Numbers always use `font-variant-numeric: tabular-nums` and are **right-aligned** in tables.
- Headings: tight tracking (-0.01em), line-height 1.1 to 1.2. Body: line-height 1.5 to 1.6.
- Labels and column headers: mono, 12 px, uppercase, letter-spacing 0.06em, `--muted`.

---

## 4. Indian number formatting (important)

Use Indian grouping and the rupee sign everywhere.

```ts
// src/lib/format.ts
export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
// ₹1,25,000

export const inrCompact = (n: number) =>
  new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n);
// check output in your target browsers; expect lakh/crore style (e.g. 4.2L)
```

Percentages: one decimal for rates (`3.4%`), none for shares. Never mix lakh and million in one view.

---

## 5. Layout, spacing, shape

- **Spacing:** 4 px base (4, 8, 12, 16, 24, 32, 48, 64).
- **Radius:** 4 px (inputs, chips), 8 px (buttons, panels), 12 px (large cards, modal). No full pills except tags.
- **Borders:** 1 px `--rule`. Prefer **ruled lines between rows** over boxes around everything.
- **Elevation:** almost none. Panels are `--surface` with a 1 px rule. Only menus and modals get a soft shadow: `0 8px 24px rgba(20,27,45,.12)`.
- **Max content width:** 1200 px. Reading text max 68 characters.
- **Breakpoints:** 480 / 768 / 1024 / 1280.

**Ledger paper texture (page background):**
```css
body {
  background-color: var(--bg);
  background-image:
    repeating-linear-gradient(to bottom, transparent 0, transparent 31px, var(--rule) 31px, var(--rule) 32px);
}
```
Keep it very subtle. Turn it off behind dense tables and charts (use `--surface` there).

---

## 6. App shell

**Not** a left sidebar of icons.

```
┌──────────────────────────────────────────────────────────────┐
│ [logo] The Ledger      Overview  Personas  Channels  Lab ... │  ← top bar, text tabs, active = ink underline
├──────────────────────────────────────────────────────────────┤
│ ▏GST-1 11th ▏▏GST-3B 20th ▏ ... ▏Adv. tax 15 Dec ▏  ← compliance calendar strip (sticky)
├──────────────────────────────────────────────────────────────┤
│ Folio 03 · Channels                                  [Ctrl+K] │  ← page title with folio number
│                                                              │
│  content                                                     │
└──────────────────────────────────────────────────────────────┘
```

- **Top bar:** logo mark, product name, text tabs, theme toggle, Ctrl+K hint. Active tab = 2 px ink underline that slides between tabs (Motion `layoutId`).
- **Compliance strip:** sticky under the top bar, horizontal, scrolls on mobile. Deadlines are tick marks; today is a navy marker. (Verify all dates before shipping.)
- **Folio label:** each page opens with `Folio 01 · Overview`, `Folio 02 · Personas`, and so on, in mono. Small detail, strong identity.
- **Mobile:** top bar collapses into a bottom tab bar with 5 items max; compliance strip stays as a thin scrollable row.

---

## 7. Logo

Current mark: **navy "L" with one large coral drop** (the leak). Source file will be `public/brand/logo-mark.svg`.

| Rule | Value |
|---|---|
| Colors | L = `--ink` (Pearl on dark backgrounds), drop = `--leak`, always |
| Clear space | at least the diameter of the drop on every side |
| Minimum size | 16 px (favicon), solid fill only |
| Versions | `logo-mark.svg` (full), `logo-mark-solid.svg` (no inner lines, for small sizes), `logo-wordmark.svg` (mark + "The Ledger" set in Fraunces) |
| Never | recolor the drop, add gradients or shadows, stretch, place on photos, use coral for the L |

**The drop is a system element.** The same drop shape is the **leak marker** in the Flow Map and the **error dot** in forms. That ties brand and product together.

Wordmark is set in the real font (Fraunces), not generated by an image AI.

---

## 8. Components

### 8.1 Buttons
| Variant | Style |
|---|---|
| Primary | `--accent` fill, `--bg` text, 8 px radius, 44 px tall |
| Secondary | transparent, 1 px `--ink` border |
| Ghost | no border, underline on hover |
| Destructive/Reject | `--leak-text` text, 1 px `--leak` border |

States: hover (sheen sweep, see motion), pressed (scale 0.98), focus (2 px `--focus` ring with 2 px offset), loading (label replaced by a stroke-draw spinner; width stays fixed), disabled (`--faint`).

### 8.2 Inputs (ledger-line fields)
- Label floats up on focus or when filled. 16 px text, 44 px height.
- Bottom rule 1 px `--rule`; on focus a 2 px `--ink` rule **draws left to right** (`scaleX 0 → 1`, 220 ms).
- Error: rule turns `--leak`, small drop icon at the right, message below in `--leak-text`, announced via `aria-live="polite"`.
- Use correct `type`, `inputmode` and `autocomplete` attributes.

### 8.3 Channel Ledger (table)
- Ruled rows, no zebra stripes, no card per row.
- Columns: Channel · CAC · Speed · Scale · Effort · Score. Numbers mono and right-aligned.
- Sticky header, sortable columns (arrow icon), row hover = `--surface-2`.
- Score shown as a thin horizontal bar (navy), not a colored badge.
- Mobile: rows become stacked entries with the label on the left and the value on the right.

### 8.4 Persona and segment panels
- Panel = `--surface` + 1 px rule, header in Fraunces, facts as a two-column ledger list (label muted, value ink).
- The **beachhead** segment gets a 2 px ink top border and a "Beachhead" mono tag. Never a coral highlight.

### 8.5 Tags and chips
Mono 12 px, 4 px radius, 1 px rule, transparent fill. Status chips use text plus a small dot (navy dot normal, coral dot = needs attention).

### 8.6 Modal, drawer, menu
- **Leak drawer** (Flow Map click): slides in from the right, 420 px wide, focus trapped, Esc closes.
- **Command bar (Ctrl+K):** centered modal, search input at top, grouped results (Personas, Channels, Assumptions, Pages), arrow keys to move, Enter to open.
- Overlay is `rgba(20,27,45,.4)`.

### 8.7 Toasts
Bottom-left, 4 s, ink background with pearl text; error toast has a coral drop icon.

### 8.8 Icons
`lucide-react`, 1.5 px stroke, 18 or 20 px, color inherits `currentColor`. No emoji as icons.

---

## 9. Screens

### 9.1 Overview (hero)
- Left 2/3: **Flow Map**. Right 1/3: three key numbers in large Fraunces numerals (Paid users, CAC, 90-day revenue) with a thin ledger rule between them.
- Under the map: "Biggest leak" line with the coral drop and the fix, clickable.

### 9.2 Personas and Segments
3 to 4 persona panels plus a segment comparison ledger. Beachhead marked as in 8.4.

### 9.3 Channels
Channel Ledger plus a "Rejected options" section (with the reason for each). Showing what you rejected is part of the strategy story.

### 9.4 Funnel Lab
Left: sliders (CAC, rates, channel mix, price) grouped in a ledger list with live numeric value at the right. Right: Flow Map plus "Runway" readout (90-day revenue, payback, LTV : CAC). Changed values show a small ▲/▼ against the base scenario. Provide a "Reset to base" ghost button.

### 9.5 Partnerships
A map of partner types (CAs and accountants, SaaS marketplaces, banks/fintech, campuses, communities) as a simple ruled table with fit, effort and first action. No graph hairball.

### 9.6 Roadmap
30/60/90-day timeline drawn **on the compliance calendar**, with owner and metric on each item.

### 9.7 Tracker (admin)
Ruled lead table with status filter, funnel counts, commission counter and a **milestone progress line** (5 / 7 / 10 conversions, with ₹4,000 / ₹7,000 / ₹11,000 marks). Every table has an empty state.

### 9.8 Login
See `plan.md` Section 8.1. Waves are navy tints with one coral thread; ledger-line fields; no "Create account" link (single admin).

---

## 10. Data visualization rules

**Flow Map (Sankey-style river):**
- Stages left to right: Awareness → Visit → Signup → Activated → Paid → Retained.
- Stream width = user count. Stream color = `--ink`, opacity stepping from 1.0 at the start to about 0.35 at the end.
- **Leak = the gap between a stage's input and output.** Draw it as a coral wedge falling off the stream, with the **drop icon** at its tip. The largest leak has a slightly bigger drop.
- Labels in mono; counts use Indian formatting.
- Hover a stream: others fade to 30 %. Click a drop: opens the leak drawer (cause, fix, expected uplift).
- D3 computes layout (`d3-sankey`, `d3-scale`); React renders the SVG. D3 never touches the DOM.
- Provide a text alternative: a visually hidden table with the same numbers.

**Other charts:** lines 2 px navy, gridlines `--rule`, one coral series only when it represents a leak or a shortfall, direct labels instead of legends where possible. No pie or donut charts.

---

## 11. Motion

**Tokens**

| Name | Duration | Use |
|---|---|---|
| instant | 120 ms | hover color, icon swap |
| base | 220 ms | focus rule, tab underline, drawer |
| slow | 400 ms | page and panel entry |
| draw | 800 ms | Flow Map streams on load, count-up numbers |

**Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` for entries; `ease-in` for exits.

**Signature motions**
- Flow Map streams draw on from left to right on first view (once).
- Numbers count up once when they enter the viewport.
- Tab underline slides between tabs.
- Button sheen sweeps on hover.
- Leak drop does one gentle bounce when the map finishes drawing, then rests.

**Rules**
- Animate only `transform` and `opacity`.
- Respect `prefers-reduced-motion`: no draw-on, no count-up, no bounce; use instant fades.
- Never animate on every re-render. Sliders update numbers without replaying entry animations.
- No auto-playing loops except the login waves (slow, off with reduced motion).

---

## 12. States

| State | Treatment |
|---|---|
| Loading | Ruled-line skeleton: horizontal rules that pulse softly (no spinners for page content) |
| Empty | Short ledger-style message ("No entries yet"), one primary action |
| Error | Coral drop icon, plain-language message, a retry button |
| Success | Navy check, brief toast |
| Offline / DB paused | Banner: "Data is waking up, try again in a moment" (Supabase free projects can pause) |

---

## 13. Accessibility

- WCAG AA contrast everywhere (see Section 2 table; coral text on paper uses `--leak-text`).
- Never rely on color alone: leaks also have the drop icon and a text label; positive/negative also have ▲/▼.
- Visible focus rings on everything interactive. Full keyboard use, including the Flow Map (leaks are focusable buttons) and the command bar.
- Semantic HTML first (`nav`, `main`, `table`, `button`). Tables are real tables.
- Touch targets at least 44 × 44 px.
- Errors announced with `aria-live`. Modals trap focus and restore it on close.
- Charts have text alternatives.

---

## 14. Performance

- Animate compositor-friendly properties only.
- Load D3 only on pages that need it (dynamic import of the chart components).
- Fonts via `next/font`, with `display: swap` and only the weights you use.
- Images and the logo as SVG. No stock photography.
- Static pages for the Growth Model so they load instantly; the Tracker is the only dynamic area.

---

## 15. Don'ts

- No glassmorphism, no neon glows, no gradient cards.
- No coral for decoration or primary buttons.
- No fourth hue (green for "good", blue for "info"). Use navy plus icons.
- No generic icon-only sidebar.
- No cards around everything; use rules and whitespace.
- No pure black or pure white.
- Do not copy layouts or imagery from the reference designs you collected; only the palette is borrowed.

---

## 16. UI build order (maps to `plan.md` days)

| Day | UI work |
|---|---|
| 11 | `tokens.css`, fonts, Tailwind theme, theme toggle, base typography, app shell skeleton |
| 12 | Flow Map (static data first, then model output) with leak drops |
| 13 | Funnel Lab sliders, count-ups, Motion setup, reduced-motion handling |
| 14 | Channel Ledger, compliance strip, command bar, persona panels, folio labels |
| 15 | Login screen (2-hour box) |
| 17 | Tracker screen, empty/error states |
| 18 | Mobile pass, accessibility pass, performance pass, QR on the deck |

---

## 17. UI definition of done

- [ ] All colors come from tokens; no hard-coded hex in components
- [ ] Light and dark both work
- [ ] Every number uses Indian formatting and tabular figures
- [ ] Coral is used only for leaks and errors
- [ ] Every interactive element has hover, focus, active and disabled states
- [ ] Works at 360 px width with no sideways scroll
- [ ] Keyboard-only walkthrough passes (including command bar and leak drawer)
- [ ] `prefers-reduced-motion` tested
- [ ] Lighthouse accessibility score checked and issues fixed
- [ ] Logo shows correctly at 16, 32 and 512 px
