# FlowFinance Growth Platform: Build Plan

> One build, two uses: the **FlowFinance Level 1 submission** (strategy deck + live growth model) and the **college holiday project** (a full-stack platform with a real backend).
> Solo build, 20 days. Tech stack is **locked** (Section 3).

---

## 0. Status board (fill in as you go)

| Item | Value |
|---|---|
| Level 1 deck deadline | **TBD, write the date here** |
| College project rules (topic, report format, must-have tech) | **TBD** |
| Color palette | **Ink Navy + Pearl White + Electric Coral (in use; logo made in it). Full UI spec: `ui.md`** |
| Start date | TBD |
| Current day | 0 / 20 |

---

## 1. What we are building

| # | Asset | Why it exists | Priority |
|---|---|---|---|
| 1 | **Consulting deck (PDF)** | This is the **actual Level 1 submission** (Drive link). Judged on strategy, market understanding, GTM, practicality, presentation. | **P0** |
| 2 | **Growth Model web app ("The Ledger")** | Interactive proof of the strategy: funnel river, scenario sliders, channel scorecard. Linked from the deck by QR code. | P1 |
| 3 | **Referral Tracker** | Private CRM/ledger for Level 2: leads, referral links, conversions, commission math. | P1 (built now, used if shortlisted) |

**Golden rule:** the deck is the ticket in. If time runs short, cut the web app, **never the deck**.

**What judges see vs what college sees:**
- FlowFinance judges the **strategy** (deck).
- College judges the **engineering** (the platform, code quality, report, viva).

---

## 2. Rules we must respect (from the problem statement)

**Allowed:** public research, competitor analysis, benchmarking, market sizing assumptions, consulting frameworks.

**Not allowed (can disqualify):**
- Contacting FlowFinance personnel for strategic guidance
- Plagiarism or misrepresenting data
- Spam-based acquisition
- Probing or reverse engineering their platform/infrastructure

**AI policy:** AI may support research. **Recommendations and strategic thinking must be yours.** So:
- Days 1 to 6: you decide; the AI mentor only challenges, corrects and explains.
- Every number in the deck must be sourced or labelled as an assumption (assumptions register).
- You must be able to defend every slide in a viva without the AI.

**Level 2 note:** FlowFinance gives you the official referral mechanism and verifies paid conversions. Our tracker is a **private mirror/CRM**. It never replaces their verification. "Verified" in our app means "confirmed by FlowFinance's official process", and we store the evidence note.

---

## 3. Locked tech stack

| Layer | Choice | Why (short) | Trade-off |
|---|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | React frontend and backend routes in one repo, one deploy, no CORS | Server vs client components take a bit to learn |
| Styling | **Tailwind CSS** | Fast, consistent, easy to drive from design tokens | Long class strings; solved by components |
| Animation | **Framer Motion (Motion)** | Declarative animation: count-ups, stream draw-on, layout transitions | Must run in client components; keep animation light |
| Charts | **d3-sankey / d3-scale (math only) + React for drawing** | D3 computes the layout, React renders the SVG | Needs care to avoid D3 touching the DOM |
| Database + Auth | **Supabase (Postgres, Auth, RLS)** | DB, login and row-level security without writing an auth server | Free projects pause after about a week idle; wake it before demos |
| Validation | **Zod** | One schema checks inputs on server and types on client | Extra boilerplate; worth it |
| Tests | **Vitest** | Fast unit tests for the funnel math and services | None meaningful |
| Hosting | **Vercel** | Best fit for Next.js, instant previews, no sleep delay on referral links | Serverless limits (no long jobs; we have none) |
| CI | **GitHub Actions** | Lint + test on every push | Small setup time |

**Why not Express on Render:** the Growth Model has no backend, the referral engine is small, Supabase already handles DB/auth/security, and Render's free tier sleeps. A slow first click on a referral link could cost a conversion. Express would only win with background jobs, websockets or heavy compute; we have none.

**Real backend skill still shows** through a service layer, validation, idempotent conversion verification, RLS policies, rate limiting, audit trail and tests.

---

## 4. Architecture

```
Browser (React client components: charts, sliders, motion)
   │
   ├── Static strategy data (src/data/*.ts)      ← personas, channels, assumptions, calendar
   ├── Model engine (src/model/*.ts, pure fns)   ← funnel + revenue math, no UI, tested
   │
Next.js server (Route Handlers + Server Actions)
   ├── app/api/*  → validate (Zod) → service layer → repository → Supabase
   └── app/r/[code] → log click → redirect to FlowFinance official referral URL
   │
Supabase Postgres (RLS on every table, service key only on the server)
```

**Layering rule (this is the backend-quality part):**
`route handler → service (business rules) → repository (queries) → database`.
Route handlers never contain business logic. Services never know about HTTP.

**Two separate worlds in one repo:**
1. **Growth Model:** public, static, fast, no database calls.
2. **Referral Tracker:** private, admin-login only, database-backed.

---

## 5. Folder structure

```
flowfinance-growth/
├─ src/
│  ├─ app/
│  │  ├─ (public)/
│  │  │  ├─ page.tsx              # Overview: Flow Map + compliance strip
│  │  │  ├─ personas/page.tsx
│  │  │  ├─ channels/page.tsx
│  │  │  ├─ funnel-lab/page.tsx
│  │  │  ├─ partners/page.tsx
│  │  │  └─ roadmap/page.tsx
│  │  ├─ (auth)/login/page.tsx     # creative admin login (Section 8.1)
│  │  ├─ (admin)/tracker/          # login-protected
│  │  ├─ api/
│  │  │  ├─ leads/route.ts
│  │  │  ├─ leads/[id]/route.ts
│  │  │  ├─ conversions/route.ts
│  │  │  ├─ conversions/[id]/verify/route.ts
│  │  │  └─ stats/route.ts
│  │  └─ r/[code]/route.ts        # tracked redirect
│  ├─ model/                      # funnel.ts, revenue.ts, scenarios.ts, *.test.ts
│  ├─ data/                       # personas.ts, channels.ts, assumptions.ts, calendar.ts
│  ├─ components/                 # FlowMap, ComplianceStrip, ChannelLedger, ScenarioPanel, CommandBar, LoginCard, WaveBackdrop
│  ├─ server/
│  │  ├─ services/                # leads.service.ts, conversions.service.ts, stats.service.ts
│  │  ├─ repositories/            # leads.repo.ts, conversions.repo.ts
│  │  └─ lib/                     # supabase-server.ts, ratelimit.ts, errors.ts
│  ├─ lib/                        # supabase-browser.ts, format.ts, cn.ts
│  └─ styles/tokens.css           # palette lives here (one-file swap)
├─ supabase/migrations/           # SQL migrations (version controlled)
├─ docs/                          # architecture.md, assumptions.md, adr/, report notes
├─ deck/                          # slide sources, exports, assets
└─ .github/workflows/ci.yml
```

---

## 6. Database design (Supabase Postgres)

All tables: `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`, `owner_id uuid references auth.users` (RLS: owner only).

| Table | Key columns | Notes |
|---|---|---|
| `channels` | name, group | e.g. campus, community, outbound, partner, paid, organic |
| `leads` | name, org, segment, channel_id, source, consent boolean, status (`new/contacted/demo/trial/converted/lost`), notes | consent must be true before outreach logging |
| `referral_links` | code (unique), channel_id, label, target_url | target is FlowFinance's official referral URL (Level 2) |
| `link_clicks` | link_id, clicked_at, ua_hash, ip_hash | hash IP/UA; never store raw IP |
| `conversions` | lead_id, plan, first_month_amount_inr numeric, status (`pending/verified/rejected`), verified_at, evidence_note, idempotency_key unique | commission is derived, not stored |
| `outreach_log` | lead_id, channel_id, template, sent_at, consent_ok | audit trail that supports "no spam" |

**Indexes:** `leads(status)`, `leads(channel_id)`, `referral_links(code)` unique, `link_clicks(link_id, clicked_at)`, `conversions(status)`.

**Derived values (SQL view or service):**
- `commission = 0.10 × first_month_amount_inr` for `status = verified`
- Milestones on verified conversions: **5 → ₹4,000, 7 → ₹7,000, 10 → ₹11,000** (commission applies regardless of milestones)
- Progress to next tier = `next_threshold − verified_count`

**RLS:** every table `enable row level security`; policy `owner_id = auth.uid()`. The `/r/[code]` redirect uses the server (service key) to log clicks, so the browser never gets write access to `link_clicks`.

---

## 7. API design

| Method | Path | Purpose | Notes |
|---|---|---|---|
| POST | `/api/leads` | create lead | Zod validated, consent required |
| GET | `/api/leads` | list + filter | pagination, status filter |
| PATCH | `/api/leads/[id]` | update status/notes | |
| GET | `/r/[code]` | log click, redirect | rate-limited, hashed IP, public |
| POST | `/api/conversions` | record a conversion | needs `idempotency_key` |
| PATCH | `/api/conversions/[id]/verify` | mark verified/rejected | idempotent: repeating it changes nothing; evidence note required |
| GET | `/api/stats` | funnel counts, commission, milestone progress | |

**Standards:** consistent error shape `{ error: { code, message } }`, proper status codes (400/401/404/409/429), input validation on every route, no secrets in client code.

---

## 8. UI direction: "The Ledger"

Not a generic card-and-line-chart dashboard. The product is finance, and its name is about flow, so the UI is an **accountant's working ledger with a river for the funnel**.

**Signature components**
1. **Flow Map (hero):** Sankey-style river: Awareness → Signup → Activation → Paid → Retained. Stream width = users. Drop-off points are marked as **leaks**; clicking a leak opens the cause, the fix and the expected uplift.
2. **Compliance Calendar strip:** horizontal timeline with Indian compliance dates (GSTR-1 on the 11th, GSTR-3B on the 20th, advance tax on 15 Jun/Sep/Dec/Mar; **verify before use**). Campaign timing is drawn against it.
3. **Funnel Lab:** sliders for CAC, conversion rates and channel mix with a live revenue and break-even ("runway") readout.
4. **Channel Ledger:** a ledger-style table (not cards): CAC, speed, scale, effort per channel, with tabular mono numerals right-aligned.
5. **Command bar (Ctrl+K):** jump to any persona, channel or assumption.
6. **Assumption Register panel:** every number links to a source or is tagged "assumption".

**Visual language:** ledger-paper grid texture, ruled lines, tick marks, tabular figures, count-up numbers, streams drawn on load. No glassmorphism, no stock gradient cards.

**Design tokens** (`src/styles/tokens.css`). Palette A (Ink Navy `#141B2D`, Pearl White `#F4F1EA`, Electric Coral `#FF5A4E`) is recommended: pearl is the ledger paper, navy is the ink, coral is used **only** for leaks. Light mode (paper) is the default; dark mode uses the same colors swapped. Derived shades are marked.

```css
:root {                       /* light = "ledger paper" (default) */
  --bg:        #F4F1EA;       /* Pearl White: the paper */
  --surface:   #FBF9F4;       /* lighter paper for panels (derived) */
  --ink:       #141B2D;       /* Ink Navy: text and flow streams */
  --muted:     rgba(20, 27, 45, 0.62);
  --accent:    #141B2D;       /* flow streams: navy, fading lighter downstream */
  --positive:  #141B2D;       /* gains: navy + up-arrow icon (no 4th color) */
  --leak:      #FF5A4E;       /* Electric Coral: drop-offs, fills and strokes only */
  --leak-text: #B8322A;       /* deeper coral for TEXT on paper (derived, verify contrast) */
  --rule:      rgba(20, 27, 45, 0.14);   /* ledger lines */
}
[data-theme="dark"] {         /* same palette, inverted */
  --bg:        #141B2D;
  --surface:   #1B2438;       /* derived */
  --ink:       #F4F1EA;
  --muted:     rgba(244, 241, 234, 0.62);
  --accent:    #F4F1EA;
  --positive:  #F4F1EA;
  --leak:      #FF5A4E;
  --leak-text: #FF5A4E;
  --rule:      rgba(244, 241, 234, 0.14);
}
```

**Alternate palettes (if you prefer):**
- **B:** Jet Black `#0B0B0C`, Smoke Grey `#8A8D93`, Cherry Red `#C8102E`
- **C:** Emerald `#0F5C45`, White `#FFFFFF`, Tangerine `#F28C28`

Use the colors only; do not copy the layouts or imagery from the reference designs.

> **Full UI specification (typography, components, motion, states, accessibility): see `ui.md`.**

**Screens:** Overview · Personas and Segments · Channels · Funnel Lab · Partnerships · Roadmap · Tracker (admin).

### 8.1 Admin login screen (creative, time-boxed)

**Reference:** a login card with soft wave corners, pill inputs and polished button/field animation. **Idea only, not a copy.** We translate it into The Ledger's language.

| Reference idea | Our version |
|---|---|
| Cloud/wave corners | **River ribbons** in navy tints (and one coral thread) that echo the Flow Map. Corner waves drift slowly. |
| Pill inputs | **Ledger-line fields:** floating label, ruled underline that draws left to right on focus, icon fades to ink. |
| "Sign in" button | Navy button with a soft sheen sweep on hover; states: idle, hover, pressed, loading, success, error. |
| "Create account" link | **Removed.** Single admin only; public signup is turned off in Supabase. Footer says "Admin access only". |
| "Remember me" | Dropped. Supabase keeps the session by default. |

**Animation spec (professional, light):**
- Field focus: underline `scaleX 0 → 1` (about 220 ms), label floats up, icon color transitions.
- Button hover: sheen sweep across the button; press: slight scale (0.98).
- Loading: button label swaps to a small stroke-draw spinner (button keeps its width, so no layout jump).
- Success: spinner morphs to a checkmark, then the waves sweep across to reveal the Tracker.
- Error: gentle horizontal shake, coral underline, message announced via `aria-live`.
- Background waves: wide SVG that loops with `translateX` (20 to 30 s), not path morphing.
- Only animate `transform` and `opacity`. Respect `prefers-reduced-motion` (waves freeze, shake becomes a color change).

**Rules for this screen:** correct `autocomplete` attributes (`email`, `current-password`), a show/hide password button, visible focus rings, a generic error message ("Invalid email or password"), and rate limiting on attempts.

**Time-box:** about 2 hours on Day 15. Only you use this screen; judges mainly see the public Growth Model. Spend your polish time there first.

---

## 9. Core model logic (the heart of the Growth Model)

Pure TypeScript functions in `src/model/`, with no UI imports and full unit tests.

**Inputs (per channel):** spend (₹), cost per reach, visit rate, signup rate, activation rate, paid conversion rate, first-month price, monthly retention.

**Outputs:**
- Users at each stage (feeds the Flow Map)
- CAC = spend ÷ paid users
- 90-day revenue and simple payback period
- LTV estimate = price × average lifetime months (assumption stated)
- LTV : CAC ratio

**Scenario engine:** takes a base scenario plus slider overrides and returns the new model output. Sliders never mutate the base data.

**Test cases (write first):** zero spend, 100% conversion, a stage with 0%, rounding behaviour, negative input rejection.

---

## 10. Deck outline (about 22 to 26 slides, PDF)

1. **Executive summary:** thesis, beachhead segment, 90-day plan, target numbers
2. **Business understanding (4–5):** platform teardown, target customers, personas, industry landscape, TAM/SAM/SOM
3. **GTM (5–6):** entry wedge, positioning, segmentation, customer journey, acquisition plan
4. **Growth and distribution (5–6):** channels scored with accepted and rejected options (organic, referral, partnerships, community, campus ambassadors, performance marketing, outbound)
5. **Revenue and expansion (3):** conversion framework, funnel leaks and fixes, retention and expansion, strategic partnerships
6. **KPIs (2):** metric tree from acquisition to revenue, with targets
7. **Roadmap (1–2):** 30/60/90 days with owners and metrics
8. **Appendix:** assumptions register, sources, competitor benchmark

**Required submission items mapped:** Growth Strategy Deck ✓ · GTM Plan (section 3) ✓ · Customer Acquisition Strategy (section 4) ✓ · Distribution Strategy (section 4) ✓ · Partnership Recommendations (sections 4/5) ✓ · Conversion Framework (section 5) ✓ · KPI Framework (section 6) ✓ · Execution Roadmap (section 7) ✓

**Insight to build around:** SMB finance demand is driven by compliance calendars. Time campaigns, webinars and CA/accountant outreach to those windows.

---

## 11. Day-wise plan (20 days) with teacher session

### Teacher session protocol
At the end of each day send: **"Day N done, teach me"** plus what you built or your notes. The mentor then:
1. Explains the day's concept from the basics
2. Explains **why this tool/choice**, and the trade-off
3. Asks you **3 questions**
4. If you cannot answer, repeat the topic before moving on

### Phase A: Research and strategy (no code)

| Day | Your work | Done when | Teacher topic |
|---|---|---|---|
| 1 | Study FlowFinance from public sources (site, pricing, features, reviews). List 5–8 competitors. | 1-page platform teardown + competitor table | How to read a SaaS business: who pays, for what, how it earns |
| 2 | Customer types and 3–4 personas | Persona sheet | Segments vs personas; what a beachhead customer is |
| 3 | Market sizing and industry landscape | TAM/SAM/SOM with assumptions listed | Top-down vs bottom-up sizing |
| 4 | Choose ONE beachhead segment; positioning; customer journey | Positioning statement + journey map | Why one sharp segment beats "everyone" |
| 5 | List and score all channels from the problem statement | Channel scorecard | CAC and fair channel scoring |
| 6 | Funnel numbers, KPIs, assumptions register | Assumptions register v1 | AARRR funnel, conversion math, LTV vs CAC |

### Phase B: Deck (the real submission)

| Day | Your work | Done when | Teacher topic |
|---|---|---|---|
| 7 | Slides: business understanding | Section 2 drafted | Consulting storyline: one message per slide |
| 8 | Slides: GTM, growth and distribution | Sections 3–4 drafted | Referral loops and community-led growth |
| 9 | Slides: revenue, KPIs, roadmap | Sections 5–7 drafted | Metric trees and realistic targets |
| 10 | Complete the draft deck end to end | **Full draft PDF exists** | Showing rejected options to build credibility |

**By Day 10 you can already submit.** If the deadline is earlier than Day 20, submit then and keep building.

### Phase C: Build the platform

| Day | Your work | Done when | Teacher topic |
|---|---|---|---|
| 11 | Set up Next.js, TS, Tailwind, Supabase, CI, tokens, folders. Write funnel math plus tests. | `npm test` passes for model | Why Next.js; server vs client components; keeping math separate from UI |
| 12 | Build the Flow Map | River renders from model output | D3 for math, React for drawing |
| 13 | Build Funnel Lab and Motion animations | Sliders update Flow Map live | State vs derived state; how Motion works |
| 14 | Channel Ledger, compliance strip, command bar | All public screens navigable | Component design; keyboard accessibility |
| 15 | Database schema, migrations, RLS, admin login (creative login UI, 2-hour box, Section 8.1) | RLS verified with two test users; login works end to end | Postgres design, keys, indexes, what RLS protects; how auth sessions work |
| 16 | Referral APIs: leads, click redirect, conversions, verify, stats | All endpoints tested | API design, validation, idempotency, rate limiting |
| 17 | Tracker screen; deploy to Vercel | Live URL works | Deployment, env vars, CI basics |

### Phase D: Finish

| Day | Your work | Done when | Teacher topic |
|---|---|---|---|
| 18 | Polish, mobile check, add QR code to the deck | Deck links to the live app | Performance basics |
| 19 | Cross-check every number against the assumptions register; export final PDF; test the Drive link in incognito | **Final submission ready** | Mock viva: hard judge questions |
| 20 | Buffer; README; architecture diagram; college report | Repo + report complete | Documentation that earns marks |

---

## 12. Security checklist

- [ ] Service-role key only in server env vars, never in client code
- [ ] RLS enabled on **every** table, tested with a second user
- [ ] Zod validation on every route
- [ ] Rate limit on `/r/[code]` (public endpoint)
- [ ] IP and user-agent hashed, never stored raw
- [ ] Consent flag required before outreach is logged
- [ ] No secrets committed (`.env.local` in `.gitignore`)
- [ ] Idempotency key on conversion creation; repeat verify is safe

---

## 13. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Generic strategy | Looks like every other submission | One beachhead; show rejected options; compliance-calendar insight |
| Unsourced numbers | Loses credibility | Assumptions register; sourced or labelled |
| Over-building the app | Deck suffers | Deck is done by Day 10; cut the app first |
| Supabase pauses (idle) | Demo fails | Open the app the day before; keep Growth Model static |
| Drive link not public | Submission invisible | Test in incognito |
| Rule violation | Disqualification | No contact with FlowFinance staff; no platform probing; no spam |
| Using AI to write strategy | Rule violation + weak viva | Strategy is yours; AI explains and challenges |
| Level 2 starts suddenly | Missed conversions | Tracker and outreach assets ready before shortlisting |

---

## 14. Presentation and viva strategy

- Open with the thesis and beachhead on one slide, then 90 seconds on the compliance-calendar insight.
- For every channel: show its score, why it ranks there, and what you rejected and why.
- QR code on the funnel slide opens the live Growth Model; the deck must still work **without** the app.
- Close on the roadmap with target numbers.
- Viva: be ready to explain any number's source, why one segment, why these channels, why this stack.

---

## 15. Definition of done

- [ ] Final deck PDF covers all 8 required items and is accessible from a Drive link
- [ ] Every figure traces to the assumptions register
- [ ] Growth Model live on Vercel, QR in the deck
- [ ] Tracker works end to end (lead → click → conversion → commission)
- [ ] Tests pass; CI green
- [ ] README, architecture doc and college report written
- [ ] You can explain every part without AI help

---

## 16. Next step

Palette tokens are in `src/styles/tokens.css` (Section 8). The UI design pass starts on Day 11.
