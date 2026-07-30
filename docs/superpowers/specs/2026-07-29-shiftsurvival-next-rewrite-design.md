# ShiftSurvival Next.js + shadcn Rewrite — Design Spec

**Date:** 2026-07-29  
**Status:** Approved — implementation plan written  
**Decisions locked:** Full React rewrite (C) · TypeScript calcs (A) · Next.js App Router + Vercel (A) · Scope = 3 panels + advances + action strip (C)

---

## 1. Goal

Replace the Streamlit UI with a **Next.js App Router + shadcn** product that keeps ShiftSurvival’s timing-survival story, ports calculation logic to TypeScript, and ships a screenshot-ready dashboard that scores better on UX, Innovation surface, and Ambition without diluting Problem-Solution Fit.

**Win line (unchanged):** Know if you'll survive until rent — before you're broke.

---

## 2. Non-goals

- Auth / accounts
- ML forecasts
- Shift-offer “worth it?” calculator
- A fourth main panel
- Keeping Streamlit as the primary demo surface
- Client-side loading of full `transactions.csv` (~3MB)

---

## 3. Architecture

### Approach

**Server-rendered dashboard with URL-driven state.**

```
data/*.csv
    → lib/data/loader.ts (cached parse)
    → lib/calculations/* (pure TS, Vitest)
    → app/page.tsx (Server Component)
    → components/* (shadcn client where interactive)
```

- Query params: `worker` (default `W-0001`), `demo` (`1` = demo date `2026-04-28`, `0` = today).
- CSV parse + worker slice happen **on the server**. Only the computed dashboard DTO reaches the client.
- Module-level / `unstable_cache` memoization of parsed DataFrames (or equivalent typed tables) so worker switches stay fast on Vercel.

### Why not API routes or build-time JSON

- API routes add a round-trip and hurt first paint for screenshots.
- Build-time per-worker JSON is less flexible for demo-date toggle and increases build complexity.

### Repo layout (target)

```
app/
  layout.tsx
  page.tsx
  globals.css
components/
  dashboard/
    brand-header.tsx
    action-strip.tsx
    safe-to-spend.tsx
    rent-week-radar.tsx
    bill-pay-timeline.tsx
    worker-controls.tsx
  ui/                    # shadcn
lib/
  data/loader.ts
  calculations/
    safe-to-spend.ts
    rent-week-radar.ts
    bill-pay-collision.ts
    action-advice.ts
  types.ts
  config.ts
data/                    # existing CSVs (unchanged source of truth)
tests/                   # Vitest — golden ports from pytest
```

Python/Streamlit under `src/shiftsurvival/` is **retired as primary entry** (may remain temporarily as reference until Vitest parity is green; README points only to Next).

---

## 4. Data contracts

### Inputs (6 CSVs, same schemas)

| File | Role in rewrite |
|------|-----------------|
| `workers.csv` | Profile strip + worker list |
| `daily_earnings.csv` | Expected earnings + pay landing |
| `transactions.csv` | Balance + essential burn |
| `recurring_obligations.csv` | Bills / rent |
| `weekly_cashflow_summary.csv` | Rent week radar |
| `earned_wage_advances.csv` | **Now used** — action strip + collision context |

### Dashboard DTO (server → UI)

```ts
type DashboardPayload = {
  worker: WorkerProfile
  asOf: string // ISO date
  safeToSpend: SafeToSpendResult
  rentWeeks: RentWeek[]
  collisions: BillPayCollision[]
  advances: AdvanceInsight
  actions: ActionAdvice[]  // 1–3 directives
}
```

Formulas for `safeToSpend`, `rentWeeks`, and `collisions` port **1:1** from current Python (`docs/product/product-spec.md` remains authoritative unless this spec explicitly overrides).

---

## 5. Feature design

### 5.1 Brand header + controls

- Product name **ShiftSurvival** is the dominant first-viewport brand signal (not a nav-only label).
- Tagline under brand: survival/timing framing, not “budget app.”
- Controls (secondary): worker `Select`, demo-date `Switch`/`Toggle`.
- Profile line: occupation · city, province · rent burden · pay type.

### 5.2 Action strip — “What should I do today?”

Derived server-side in `action-advice.ts` from safe-to-spend status, nearest collision gap, and advances:

| Condition | Directive (examples) |
|-----------|----------------------|
| `safeToSpend.status === DANGER` or `CRITICAL` | **Don’t spend** (or “Spend $0 beyond essentials”) |
| Active collision with `gap_days > 0` | **Rent/bill gap: N days** (name the obligation) |
| Relevant advance | **Bridge with advance ≈ $X + $fee** — see advance selection below |

Rules:

- Emit **1–3** actions max; highest severity first.
- No fourth panel — strip sits above Safe to Spend.
- Copy is imperative and concrete (what to do), not educational filler.

**Advance selection (deterministic):**

1. If any advance for the worker has `status === outstanding` and `requested_at <= asOf` → use that amount + fee (latest such row if several).
2. Else if any advance has `requested_at` within 30 days before `asOf` → use that amount + fee (latest).
3. Else if worker has any historical advances → use median `amount_cad` and median `fee_cad`.
4. Else → omit advance directive (still show Don’t spend / gap if applicable).

### 5.3 Safe to Spend Today

- Large amount, status band (OK / TIGHT / CRITICAL / DANGER), headline.
- Accordion **Why this number?** with ≥4 breakdown lines (same math as today).
- Optional muted note only when step (1) of advance selection finds an outstanding advance (do not footnote on median-only fallback).

Status thresholds (unchanged): OK ≥ $100, TIGHT $25–99, CRITICAL $0–24, DANGER < $0.

### 5.4 Rent Week Radar

- 4–6 weeks as a horizontal runway (not emoji-only).
- Each week: start date, net cashflow, buffer days, status color (GREEN / YELLOW / RED) per existing classify rules.
- Optional expand/detail for one week (net + negative-balance flag) — preferred but not blocking if time-crunched; runway itself is required.

### 5.5 Bill vs Pay Timing

- Horizontal timeline: obligation due marker vs expected pay-land marker + gap label.
- List fallback under timeline for accessibility.
- Positive empty state when no collisions in the 14-day window.

Collision logic ports from Python, including pay lag when `paid_same_day === 0` (default lag 2 days).

### 5.6 Wage advances (folded in)

Not a fourth panel. Uses:

1. Action strip bridge suggestion.
2. Safe-to-spend footnote when status is outstanding near `asOf`.
3. Optional caption on collisions when `reason_code` historically ties to `bill_due` for this worker (nice-to-have; skip if timebox hits).

---

## 6. Visual / UX direction

**Look:** Utility survival — cool slate surfaces, sharp amber/red for danger, restrained neutrals.  
**Avoid:** Purple/indigo AI-default gradients; cream + terracotta serif template; broadsheet newspaper layout; emoji-as-status.

**Components (shadcn):** Card, Badge, Accordion, Select, Switch, Separator, Alert, Tooltip (as needed). Semantic tokens only (`bg-background`, `text-muted-foreground`, status via Badge variants / CSS variables — not raw `bg-red-500` sprinkled ad hoc).

**First viewport (screenshot #1):** Brand + action strip + Safe to Spend hero. Radar + timeline below fold or immediately under in wide layout without competing with the hero amount.

**Motion:** Subtle only (e.g. status fade / strip entrance) — 2–3 intentional motions max; no noise.

---

## 7. Testing

| Layer | Tool | Coverage |
|-------|------|----------|
| Unit | Vitest | Golden W-0001 safe-to-spend on demo date (−$2,094.48 DANGER); rent-week classify; collision detection; action-advice cases |
| Integration | Vitest | Worker switch changes DTO fields; data loader returns all 6 tables |
| Manual Tier 0 | Checklist | Hosted URL, demo path W-0001, screenshots |

Python pytest may remain until Vitest parity; submission gate becomes **Vitest green + Tier 0 manual**.

---

## 8. Deploy & submission

1. Public GitHub with Next app as primary.
2. Vercel hosted URL; `data/*.csv` available at runtime (repo-committed).
3. README: `npm i` / `npm run dev` / `npm run build` / Vitest; remove Streamlit as primary run path.
4. Five screenshots: hero DANGER, Why expanded, red rent week, collision timeline + gap, worker switch or action strip with advance.
5. Demo script updated for new UI affordances (action strip called out at ~0:15).

---

## 9. Migration / cutover

1. Scaffold Next + shadcn in repo (root preferred for Vercel simplicity).
2. Port types + config constants.
3. Port loader + three calcs + action-advice; lock Vitest goldens.
4. Build UI sections in order: header → action → hero → radar → timeline.
5. Update README, memory-bank, CLAUDE sync block, product-spec UI notes.
6. Retire Streamlit from docs/run instructions; delete or archive `src/shiftsurvival/ui` only after Vitest parity (implementation plan will sequence this safely).

---

## 10. Success criteria (judging-aligned)

| Criterion | Proof in this rewrite |
|-----------|------------------------|
| Innovation | Timeline + rent runway + advance-aware action strip (timing, not categories) |
| Technical | TS ports with goldens; server-cached multi-CSV; clean module boundaries |
| Functional | One-take W-0001 loop works end-to-end on hosted URL |
| Problem-Solution | Same three questions + “what do I do today” |
| UX | shadcn polish; screenshot-ready first viewport |
| Ambition | Left Streamlit for production-shaped Next stack; used 6th CSV |

---

## 11. Open decisions closed by this spec

| Topic | Decision |
|-------|----------|
| UI stack | Next.js App Router + shadcn + Vercel |
| Calc language | TypeScript (no Python runtime in prod) |
| Scope | 3 panels + advances insight + action strip |
| Data loading | Server-side CSV, cached |
| Streamlit | Retired as primary demo |
| Fourth panel | No |
