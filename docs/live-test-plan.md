# Live Test Plan — FlowFinance ("The Ledger")

**Target URL:** `https://homelab.tail5972f6.ts.net` (or `http://homelab:3001` locally)

---

## 1. Infrastructure & Security Smoke Checks
- [ ] **`GET /api/health`:** Returns `200 OK` with `{"status":"ok","db":"connected"}`.
- [ ] **Private ports closed externally:** Confirm `http://homelab:8000` (Coolify) and `5432` (Postgres) are **not** reachable outside your Tailscale network.
- [ ] **Security headers:** Inspect Network tab on `/` → verify `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`, and `Strict-Transport-Security`.

---

## 2. Page-by-Page Public Growth Model Tests
| Route | What to Test | Expected Result |
|---|---|---|
| **`/` (Overview)** | 1. Flow Map renders 6 stages (`Awareness` → `Retained`)<br>2. Click any coral drop or "Biggest leak" bar<br>3. Press `Ctrl+K` (Command Bar) and search `"CA"`<br>4. Hover/focus `Info` icon in Compliance Strip<br>5. Toggle Light / Dark theme | 1. Clean pearl paper (`#F4F1EA`) center with ruled side gutters<br>2. `LeakDrawer` slides in with cause, fix, uplift; `Esc` closes<br>3. Modal jumps to selected page/item<br>4. Tooltip `"Verify official dates before launch"` appears without overlapping `GSTR-3B`<br>5. Dark ink (`#141B2D`) inverts cleanly |
| **`/personas`** | Verify 3 persona cards | Mid-size CA & Compliance Firms has `2px` ink top border and `Beachhead` tag |
| **`/channels`** | Click `CAC` and `Score` column headers to sort; scroll to `Explicitly rejected` | Table sorts cleanly; numbers right-aligned in Indian format (`₹`) |
| **`/funnel-lab`** | Drag `Total budget scale`, `Visit rate lift`, and `First-month price` sliders; click `Reset to base` | `FlowMap` & Runway (`Paid users`, `Blended CAC`, `Payback`, `LTV : CAC`) update live with `▲/▼` deltas; Reset restores defaults |
| **`/partners`** | Inspect Partner Ecosystem Matrix | 5 partner types with Fit, Effort, and First Action |
| **`/roadmap`** | Inspect 30 / 60 / 90-Day milestones | Each window anchored to Indian GST / TDS / Advance Tax dates |

---

## 3. Auth, Database & Referral Tracker Tests
| Route | What to Test | Expected Result |
|---|---|---|
| **`/tracker` (logged out)** | Open `/tracker` in an Incognito window | Server redirects immediately to `/login` |
| **`/login`** | 1. Enter wrong password → submit<br>2. Click `Explore with Demo Admin` (or sign in with `admin@flowfinance.in` / `Admin@123456`) | 1. Gentle shake, coral underline, `"Invalid email or password"`<br>2. Redirects to `/tracker`; top bar button links to `/tracker` |
| **`/tracker` (logged in)** | 1. Verify seeded lead (`Rohan Mehta, FCA`) & `₹500` commission<br>2. Try adding a lead **without** checking consent<br>3. Check consent & add a new lead, then refresh page<br>4. Change lead status (`new` → `demo`)<br>5. Click `Sign out` | 1. Stats & milestone progress load from Postgres<br>2. Inline validation blocks submit<br>3. New lead persists in Postgres across reload<br>4. Status updates via `PATCH /api/leads/[id]`<br>5. Cookie cleared; redirects to `/login` |
| **`/r/ca-gst-dec`** | Open `https://homelab.tail5972f6.ts.net/r/ca-gst-dec` | Logs hashed IP/UA click in `link_clicks` and redirects (`302`) to `https://flowfinance.in` |
| **`/nonexistent-page`** | Open any unknown route | Ledger-styled `404 · Folio not found` page with `Return to Overview` |

---

## 4. Responsive & Postman Verification
- [ ] **Desktop (`1440px`):** Side gutters + 5% left margin line visible; zero horizontal scroll (`scrollWidth <= innerWidth`).
- [ ] **Mobile (`375px`):** Vertical margin line hidden; bottom tab bar visible; Compliance Strip scrolls horizontally with hidden scrollbar; zero horizontal page scroll.
- [ ] **Postman Suite:** Import [FlowFinance.postman_collection.json](../postman/FlowFinance.postman_collection.json) and [FlowFinance.postman_environment.json](../postman/FlowFinance.postman_environment.json), set `baseUrl = https://homelab.tail5972f6.ts.net`, and run all 5 folders.
