# ShiftSurvival Next.js + shadcn Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Streamlit with a Next.js App Router + shadcn dashboard that ports Safe to Spend, Rent Week Radar, and Bill vs Pay calcs to TypeScript, adds an advance-aware action strip, and is Vercel-ready.

**Architecture:** Server Components load/cache CSVs from `data/`, run pure TS calculations, and pass a `DashboardPayload` to shadcn UI. URL query params `worker` and `demo` drive state. No Python runtime in production.

**Tech Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS v4, shadcn/ui, Vitest, csv-parse, Vercel.

## Global Constraints

- Default worker: `W-0001`; demo date: `2026-04-28` when `demo=1`
- Calcs must stay pure (no React/Next imports in `lib/calculations/`)
- Port formulas 1:1 from `src/shiftsurvival/calculations/` and `docs/product/product-spec.md`
- Use all 6 CSVs; advances feed action strip + outstanding footnote only
- Max 3 main panels + action strip (no fourth panel)
- Visual: utility survival (cool slate, amber/red danger); no purple gradients, no cream/serif template, no emoji-as-status
- Semantic Tailwind tokens only; shadcn variants before custom colors
- Do not commit secrets; do not hardcode per-worker hero amounts
- User git rule: only commit when the user explicitly asks (skip commit steps unless told)

---

## File Structure

| Path | Responsibility |
|------|----------------|
| `app/layout.tsx` | Root layout, fonts, metadata |
| `app/page.tsx` | Server page: resolve params → build dashboard → compose UI |
| `app/globals.css` | Tailwind + theme tokens (utility survival) |
| `components/dashboard/brand-header.tsx` | Brand + tagline + profile line |
| `components/dashboard/worker-controls.tsx` | Client: worker Select + demo Switch (updates URL) |
| `components/dashboard/action-strip.tsx` | “What should I do today?” directives |
| `components/dashboard/safe-to-spend.tsx` | Hero amount, status Badge, Why accordion, advance footnote |
| `components/dashboard/rent-week-radar.tsx` | Week runway |
| `components/dashboard/bill-pay-timeline.tsx` | Collision timeline + list fallback |
| `components/ui/*` | shadcn primitives |
| `lib/config.ts` | Constants (thresholds, windows, defaults) |
| `lib/types.ts` | Shared types + DashboardPayload |
| `lib/data/loader.ts` | CSV parse + worker slice + cache |
| `lib/calculations/dates.ts` | Shared due-date / date helpers |
| `lib/calculations/safe-to-spend.ts` | Hero calc |
| `lib/calculations/rent-week-radar.ts` | Week classify |
| `lib/calculations/bill-pay-collision.ts` | Collisions |
| `lib/calculations/action-advice.ts` | Advance selection + 1–3 actions |
| `lib/calculations/build-dashboard.ts` | Compose DashboardPayload |
| `tests/unit/*.test.ts` | Vitest goldens |
| `tests/integration/dashboard.test.ts` | Worker switch / loader |
| `vitest.config.ts` | Vitest + path aliases |
| `data/*.csv` | Unchanged source of truth |
| `README.md` | Next-first run/deploy |
| `src/shiftsurvival/**` | Reference only until Vitest green; then leave in place but undocumented as primary |

---

### Task 1: Scaffold Next.js + shadcn + Vitest

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `vitest.config.ts`, `components.json`
- Modify: `.gitignore` (ensure `.next/`, `node_modules/`)
- Test: `npm run test` (empty/pass smoke)

**Interfaces:**
- Consumes: none
- Produces: runnable `npm run dev`, `npm run build`, `npm run test`; path alias `@/*` → repo root

- [ ] **Step 1: Scaffold Next app in repo root without wiping `data/` or docs**

If the root is non-empty, use create-next-app with flags that merge safely, or manual `package.json`. Preferred command (run from repo root; answer prompts to keep TypeScript, App Router, Tailwind, no src/ for Next app — keep existing `src/shiftsurvival` as Python reference):

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --turbopack --yes
```

If create-next-app refuses non-empty directory, create files manually:

```json
{
  "name": "shiftsurvival",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

Install: `next`, `react`, `react-dom`, `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `postcss`, `eslint`, `eslint-config-next`.

- [ ] **Step 2: Init shadcn and add required components**

```bash
npx shadcn@latest init --defaults
npx shadcn@latest add card badge accordion select switch separator alert button
```

Verify `components.json` exists and `components/ui/` populated.

- [ ] **Step 3: Add Vitest + csv-parse**

```bash
npm install csv-parse
npm install -D vitest @vitejs/plugin-react jsdom
```

Create `vitest.config.ts`:

```ts
import path from "node:path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
})
```

- [ ] **Step 4: Placeholder page compiles**

`app/page.tsx`:

```tsx
export default function HomePage() {
  return <main className="p-8">ShiftSurvival</main>
}
```

Run: `npm run build`  
Expected: success (or fix scaffold issues until green).

Run: `npm run test`  
Expected: pass with 0 tests or empty suite (no failures).

- [ ] **Step 5: Commit** (only if user asked)

```bash
git add package.json package-lock.json tsconfig.json next.config.ts app components.json components/ui vitest.config.ts .gitignore
git commit -m "chore: scaffold Next.js, shadcn, and Vitest"
```

---

### Task 2: Config + shared types

**Files:**
- Create: `lib/config.ts`, `lib/types.ts`
- Test: `tests/unit/config.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `DEFAULT_WORKER_ID`, `DEMO_AS_OF`, thresholds/windows from Python `config.py`
  - Types: `SpendStatus`, `WeekStatus`, `BreakdownLine`, `SafeToSpendResult`, `RentWeek`, `BillPayCollision`, `WorkerProfile`, `AdvanceInsight`, `ActionAdvice`, `ActionKind`, `DashboardPayload`, `WorkerData`

- [ ] **Step 1: Write failing config test**

```ts
// tests/unit/config.test.ts
import { describe, expect, it } from "vitest"
import { DEFAULT_WORKER_ID, DEMO_AS_OF, STATUS_OK } from "@/lib/config"

describe("config", () => {
  it("keeps hackathon defaults", () => {
    expect(DEFAULT_WORKER_ID).toBe("W-0001")
    expect(DEMO_AS_OF).toBe("2026-04-28")
    expect(STATUS_OK).toBe(100)
  })
})
```

- [ ] **Step 2: Run test — expect FAIL (module missing)**

```bash
npm run test -- tests/unit/config.test.ts
```

Expected: FAIL cannot find `@/lib/config`

- [ ] **Step 3: Implement `lib/config.ts`**

```ts
import path from "node:path"

export const ROOT_DIR = process.cwd()
export const DATA_DIR = path.join(ROOT_DIR, "data")

export const DEFAULT_WORKER_ID = "W-0001"
export const BACKUP_DEMO_WORKER_ID = "W-0008"
export const DEMO_AS_OF = "2026-04-28"

export const STATUS_OK = 100
export const STATUS_TIGHT = 25
export const STATUS_CRITICAL = 0

export const EARNINGS_FORECAST_DAYS = 3
export const OBLIGATIONS_LOOKAHEAD_DAYS = 7
export const EARNINGS_ROLLING_DAYS = 14
export const ESSENTIAL_BURN_LOOKBACK_DAYS = 30

export const COLLISION_LOOKAHEAD_DAYS = 14
export const DEFAULT_PAY_LAG_DAYS = 2

export const RENT_WEEK_MIN_BUFFER_DAYS = 3
```

- [ ] **Step 4: Implement `lib/types.ts`**

```ts
export type SpendStatus = "OK" | "TIGHT" | "CRITICAL" | "DANGER"
export type WeekStatus = "GREEN" | "YELLOW" | "RED"

export type BreakdownLine = {
  label: string
  amountCad: number
  description?: string
}

export type SafeToSpendResult = {
  amountCad: number
  status: SpendStatus
  headline: string
  breakdown: BreakdownLine[]
  asOf: string
}

export type RentWeek = {
  weekStart: string
  netCashflowCad: number
  bufferDays: number | null
  status: WeekStatus
  negativeBalance: boolean
}

export type BillPayCollision = {
  obligationName: string
  dueDate: string
  expectedPayDate: string
  gapDays: number
  amountCad: number
}

export type WorkerProfile = {
  workerId: string
  occupation: string
  city: string
  province: string
  rentBurdenBand: string
  payType: string
}

export type AdvanceInsight = {
  selection: "outstanding" | "recent" | "median" | "none"
  amountCad: number | null
  feeCad: number | null
  hasOutstanding: boolean
}

export type ActionKind = "dont_spend" | "gap" | "advance"

export type ActionAdvice = {
  kind: ActionKind
  label: string
  detail: string
}

export type TransactionRow = {
  workerId: string
  txnTs: Date
  direction: string
  amountCad: number
  isEssential: number
  runningBalanceCad: number
}

export type EarningsRow = {
  workerId: string
  workDate: Date
  netPayCad: number
  paidSameDay: number
}

export type ObligationRow = {
  workerId: string
  name: string
  category: string
  amountCad: number
  dueDayOfMonth: number
}

export type WeeklyCashflowRow = {
  workerId: string
  weekStart: Date
  netCashflowCad: number
  bufferDaysEstimate: number | null
  negativeBalanceFlag: number
}

export type AdvanceRow = {
  workerId: string
  requestedAt: Date
  amountCad: number
  feeCad: number
  status: string
  reasonCode: string
}

export type WorkerData = {
  workerId: string
  worker: WorkerProfile
  dailyEarnings: EarningsRow[]
  transactions: TransactionRow[]
  obligations: ObligationRow[]
  weeklyCashflow: WeeklyCashflowRow[]
  advances: AdvanceRow[]
}

export type DashboardPayload = {
  worker: WorkerProfile
  asOf: string
  safeToSpend: SafeToSpendResult
  rentWeeks: RentWeek[]
  collisions: BillPayCollision[]
  advances: AdvanceInsight
  actions: ActionAdvice[]
}
```

- [ ] **Step 5: Run test — expect PASS**

```bash
npm run test -- tests/unit/config.test.ts
```

- [ ] **Step 6: Commit** (only if user asked)

```bash
git commit -m "feat: add shared config and dashboard types"
```

---

### Task 3: CSV data loader

**Files:**
- Create: `lib/data/loader.ts`
- Test: `tests/unit/loader.test.ts`

**Interfaces:**
- Consumes: `DATA_DIR`, `WorkerData` types
- Produces:
  - `loadDataStore(): Promise<DataStore>`
  - `DataStore.listWorkerIds(): string[]`
  - `DataStore.getWorkerData(workerId: string): WorkerData`

- [ ] **Step 1: Write failing loader tests**

```ts
// tests/unit/loader.test.ts
import { describe, expect, it } from "vitest"
import { loadDataStore } from "@/lib/data/loader"

describe("loadDataStore", () => {
  it("loads all six tables and W-0001 slice", async () => {
    const store = await loadDataStore()
    expect(store.listWorkerIds()).toContain("W-0001")
    const w = store.getWorkerData("W-0001")
    expect(w.transactions.length).toBeGreaterThan(0)
    expect(w.dailyEarnings.length).toBeGreaterThan(0)
    expect(w.obligations.length).toBeGreaterThan(0)
    expect(w.weeklyCashflow.length).toBeGreaterThan(0)
    expect(w.advances.length).toBeGreaterThan(0)
    expect(w.worker.city).toBeTruthy()
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npm run test -- tests/unit/loader.test.ts
```

- [ ] **Step 3: Implement loader with csv-parse and module cache**

```ts
// lib/data/loader.ts — core shape
import { parse } from "csv-parse/sync"
import fs from "node:fs"
import path from "node:path"
import { DATA_DIR } from "@/lib/config"
import type { WorkerData, WorkerProfile /* row types */ } from "@/lib/types"

export class DataStore {
  constructor(
    public workers: WorkerProfile[],
    public dailyEarnings: /* EarningsRow[] */,
    public transactions: /* ... */,
    public obligations: /* ... */,
    public weeklyCashflow: /* ... */,
    public advances: /* ... */,
  ) {}

  listWorkerIds(): string[] {
    return this.workers.map((w) => w.workerId).sort()
  }

  getWorkerData(workerId: string): WorkerData {
    const worker = this.workers.find((w) => w.workerId === workerId)
    if (!worker) throw new Error(`Unknown worker_id: ${workerId}`)
    return {
      workerId,
      worker,
      dailyEarnings: this.dailyEarnings.filter((r) => r.workerId === workerId),
      transactions: this.transactions.filter((r) => r.workerId === workerId),
      obligations: this.obligations.filter((r) => r.workerId === workerId),
      weeklyCashflow: this.weeklyCashflow.filter((r) => r.workerId === workerId),
      advances: this.advances.filter((r) => r.workerId === workerId),
    }
  }
}

let cache: DataStore | null = null

export async function loadDataStore(): Promise<DataStore> {
  if (cache) return cache
  // readFileSync each CSV under DATA_DIR, parse with columns: true, cast numbers/dates
  // Map snake_case CSV headers → camelCase row types
  cache = new DataStore(/* ... */)
  return cache
}
```

Mapping notes (exact CSV headers → fields):

- `worker_id` → `workerId`
- `txn_ts` → `txnTs` (`new Date(...)`)
- `is_essential` → `isEssential` (Number)
- `running_balance_cad` → `runningBalanceCad`
- `work_date` → `workDate`
- `net_pay_cad` → `netPayCad`
- `paid_same_day` → `paidSameDay`
- `due_day_of_month` → `dueDayOfMonth`
- `week_start` → `weekStart`
- `buffer_days_estimate` → `bufferDaysEstimate` (null if empty)
- `negative_balance_flag` → `negativeBalanceFlag`
- `requested_at` → `requestedAt`
- `rent_burden_band` → `rentBurdenBand`
- `pay_type` → `payType`

- [ ] **Step 4: Run — expect PASS**

```bash
npm run test -- tests/unit/loader.test.ts
```

Expected: PASS (may take a few seconds due to transactions size).

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 4: Date helpers + Safe to Spend (TDD)

**Files:**
- Create: `lib/calculations/dates.ts`, `lib/calculations/safe-to-spend.ts`
- Test: `tests/unit/safe-to-spend.test.ts`
- Reference: `src/shiftsurvival/calculations/safe_to_spend.py`

**Interfaces:**
- Consumes: `WorkerData`, config windows/thresholds
- Produces: `computeSafeToSpend(data: WorkerData, asOf: Date): SafeToSpendResult`
- Produces helpers: `obligationDueDate(asOf: Date, dueDayOfMonth: number): Date`, `toISODate(d: Date): string`

- [ ] **Step 1: Write golden failing test**

```ts
import { describe, expect, it } from "vitest"
import { loadDataStore } from "@/lib/data/loader"
import { computeSafeToSpend } from "@/lib/calculations/safe-to-spend"

describe("computeSafeToSpend", () => {
  it("W-0001 golden on demo date", async () => {
    const store = await loadDataStore()
    const data = store.getWorkerData("W-0001")
    const result = computeSafeToSpend(data, new Date("2026-04-28T12:00:00Z"))
    expect(result.amountCad).toBeCloseTo(-2094.48, 0) // within ~$1; tighten to rel 5% if needed
    expect(Math.abs(result.amountCad - -2094.48) / 2094.48).toBeLessThan(0.05)
    expect(result.status).toBe("DANGER")
    expect(result.breakdown.length).toBeGreaterThanOrEqual(4)
  })
})
```

Use local-date construction to avoid TZ drift:

```ts
const asOf = new Date(2026, 3, 28) // month is 0-indexed
```

- [ ] **Step 2: Run — expect FAIL**

- [ ] **Step 3: Port `dates.ts` + `safe-to-spend.ts` from Python**

Port logic exactly:

- `currentBalance` = last transaction with `txnDate <= asOf` by `txnTs`, `runningBalanceCad`
- `expectedEarnings` = sum(net in last 14 days including asOf) / 14 * 3
- `obligationsDue` = sum amounts with next due in `[asOf, asOf+7]`
- `essentialDailyBurn` = essential debits in (asOf-30, asOf] / 30
- `amount = balance + expectedEarnings - obligations - burn*7`
- Status bands same as Python
- Headline from nearest housing obligation

ISO dates in result via `toISODate`.

- [ ] **Step 4: Run — expect PASS**

```bash
npm run test -- tests/unit/safe-to-spend.test.ts
```

If amount drifts due to timezone, fix all date comparisons to use YYYY-MM-DD calendar dates (strip time), matching Python `.date()` behavior.

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 5: Rent Week Radar (TDD)

**Files:**
- Create: `lib/calculations/rent-week-radar.ts`
- Test: `tests/unit/rent-week-radar.test.ts`
- Reference: `src/shiftsurvival/calculations/rent_week_radar.py`

**Interfaces:**
- Consumes: `WorkerData`
- Produces: `computeRentWeeks(data: WorkerData, limit?: number, asOf?: Date): RentWeek[]`

- [ ] **Step 1: Failing test**

```ts
it("W-0001 includes at least one RED week", async () => {
  const data = (await loadDataStore()).getWorkerData("W-0001")
  const weeks = computeRentWeeks(data, 6, new Date(2026, 3, 28))
  expect(weeks.some((w) => w.status === "RED")).toBe(true)
  expect(weeks.length).toBeGreaterThan(0)
})
```

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Port classify rules**

```
RED if net < 0 OR negativeBalance
else if net > 0 and buffer >= 3 → GREEN
else if net > 0 and buffer < 3 → YELLOW
else YELLOW
```

Filter `weekStart <= asOf + 7 days`, sort, take last `limit`.

- [ ] **Step 4: Run — PASS**

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 6: Bill vs Pay collisions (TDD)

**Files:**
- Create: `lib/calculations/bill-pay-collision.ts`
- Test: `tests/unit/bill-pay-collision.test.ts`
- Reference: `src/shiftsurvival/calculations/bill_pay_collision.py`

**Interfaces:**
- Consumes: `WorkerData`, `obligationDueDate`, `DEFAULT_PAY_LAG_DAYS`
- Produces: `computeCollisions(data: WorkerData, asOf?: Date): BillPayCollision[]`

- [ ] **Step 1: Failing test**

```ts
it("W-0001 has ≥1 collision on demo date", async () => {
  const data = (await loadDataStore()).getWorkerData("W-0001")
  const collisions = computeCollisions(data, new Date(2026, 3, 28))
  expect(collisions.length).toBeGreaterThanOrEqual(1)
  expect(collisions[0].gapDays).toBeGreaterThan(0)
})
```

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Port collision logic** including fallback when no earning in window (`expectedPay = due + lag`).

- [ ] **Step 4: Run — PASS**

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 7: Advance insight + action advice (TDD)

**Files:**
- Create: `lib/calculations/action-advice.ts`
- Test: `tests/unit/action-advice.test.ts`

**Interfaces:**
- Consumes: `SafeToSpendResult`, `BillPayCollision[]`, `AdvanceRow[]`, `asOf`
- Produces:
  - `selectAdvanceInsight(advances: AdvanceRow[], asOf: Date): AdvanceInsight`
  - `buildActions(safe, collisions, advancesInsight): ActionAdvice[]` (max 3)

- [ ] **Step 1: Failing tests**

```ts
describe("selectAdvanceInsight", () => {
  it("prefers outstanding on or before asOf", () => {
    const asOf = new Date(2026, 3, 28)
    const insight = selectAdvanceInsight(
      [
        {
          workerId: "W-0001",
          requestedAt: new Date(2026, 3, 27),
          amountCad: 71.34,
          feeCad: 4.99,
          status: "outstanding",
          reasonCode: "bill_due",
        },
      ],
      asOf,
    )
    expect(insight.selection).toBe("outstanding")
    expect(insight.hasOutstanding).toBe(true)
    expect(insight.amountCad).toBe(71.34)
  })
})

describe("buildActions", () => {
  it("emits dont_spend for DANGER and caps at 3", () => {
    const actions = buildActions(
      {
        amountCad: -2000,
        status: "DANGER",
        headline: "x",
        breakdown: [],
        asOf: "2026-04-28",
      },
      [
        {
          obligationName: "Rent",
          dueDate: "2026-05-01",
          expectedPayDate: "2026-05-03",
          gapDays: 2,
          amountCad: 1200,
        },
      ],
      { selection: "median", amountCad: 100, feeCad: 3, hasOutstanding: false },
    )
    expect(actions[0].kind).toBe("dont_spend")
    expect(actions.length).toBeLessThanOrEqual(3)
    expect(actions.some((a) => a.kind === "gap")).toBe(true)
    expect(actions.some((a) => a.kind === "advance")).toBe(true)
  })
})
```

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Implement selection rules from spec §5.2**

Order of actions: `dont_spend` (if CRITICAL/DANGER) → nearest collision `gap` → `advance` if selection ≠ `none`.

Labels:

- dont_spend: `"Don't spend"` / detail `"Spend $0 beyond essentials today."`
- gap: `"Bill gap: {n} days"` / detail `"{name} due {due} before pay lands {pay}."`
- advance: `"Bridge with advance ≈ ${amount} + ${fee}"` / detail based on selection

Median helper: sort amounts, pick middle (average of two middles if even).

- [ ] **Step 4: Run — PASS**

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 8: `buildDashboard` composer

**Files:**
- Create: `lib/calculations/build-dashboard.ts`
- Test: `tests/integration/dashboard.test.ts`

**Interfaces:**
- Consumes: all calcs + loader
- Produces: `buildDashboard(workerId: string, asOf: Date): Promise<DashboardPayload>`

- [ ] **Step 1: Failing integration test**

```ts
it("builds W-0001 demo payload with actions", async () => {
  const payload = await buildDashboard("W-0001", new Date(2026, 3, 28))
  expect(payload.safeToSpend.status).toBe("DANGER")
  expect(payload.rentWeeks.length).toBeGreaterThan(0)
  expect(payload.actions.length).toBeGreaterThan(0)
  expect(payload.worker.workerId).toBe("W-0001")
})

it("worker switch changes profile", async () => {
  const a = await buildDashboard("W-0001", new Date(2026, 3, 28))
  const store = await loadDataStore()
  const other = store.listWorkerIds().find((id) => id !== "W-0001")!
  const b = await buildDashboard(other, new Date(2026, 3, 28))
  expect(b.worker.workerId).not.toBe(a.worker.workerId)
})
```

- [ ] **Step 2: Implement**

```ts
export async function buildDashboard(workerId: string, asOf: Date): Promise<DashboardPayload> {
  const store = await loadDataStore()
  const data = store.getWorkerData(workerId)
  const safeToSpend = computeSafeToSpend(data, asOf)
  const rentWeeks = computeRentWeeks(data, 6, asOf)
  const collisions = computeCollisions(data, asOf)
  const advances = selectAdvanceInsight(data.advances, asOf)
  const actions = buildActions(safeToSpend, collisions, advances)
  return {
    worker: data.worker,
    asOf: toISODate(asOf),
    safeToSpend,
    rentWeeks,
    collisions,
    advances,
    actions,
  }
}
```

- [ ] **Step 3: Run full unit+integration**

```bash
npm run test
```

Expected: all green.

- [ ] **Step 4: Commit** (only if user asked)

---

### Task 9: Theme + layout + brand header + worker controls

**Files:**
- Modify: `app/globals.css`, `app/layout.tsx`
- Create: `components/dashboard/brand-header.tsx`, `components/dashboard/worker-controls.tsx`
- Modify: `app/page.tsx` (temporary composition)

**Interfaces:**
- Consumes: `WorkerProfile`, worker id list, `demo` boolean
- Produces: client controls that navigate to `/?worker=W-0001&demo=1`

- [ ] **Step 1: Set utility-survival theme tokens in `globals.css`**

Cool slate background, high-contrast foreground, danger/amber CSS variables mapped into shadcn theme. Avoid purple. Prefer a distinctive font pair via `next/font` (not Inter-as-default if avoidable — e.g. `IBM_Plex_Sans` + `IBM_Plex_Mono` for utility feel).

- [ ] **Step 2: `BrandHeader`**

Server component showing:

```tsx
<header>
  <h1>ShiftSurvival</h1>
  <p>Know if you'll survive until rent — before you're broke.</p>
  <p className="text-muted-foreground">
    {occupation} · {city}, {province} · rent burden: {band} · pay: {payType}
  </p>
</header>
```

Brand name must dominate (large type); tagline secondary.

- [ ] **Step 3: `WorkerControls` client component**

```tsx
"use client"
// Select worker + Switch demo date
// onChange → router.push(`/?worker=${id}&demo=${demo ? "1" : "0"}`)
```

Use shadcn `Select`, `Switch`, `Label` (add Label via CLI if missing: `npx shadcn@latest add label`).

- [ ] **Step 4: Manual check**

```bash
npm run dev
```

Open `/` — brand visible; toggling controls updates URL.

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 10: Action strip + Safe to Spend UI

**Files:**
- Create: `components/dashboard/action-strip.tsx`, `components/dashboard/safe-to-spend.tsx`

**Interfaces:**
- Consumes: `ActionAdvice[]`, `SafeToSpendResult`, `AdvanceInsight`

- [ ] **Step 1: ActionStrip**

Horizontal strip titled “What should I do today?” rendering 1–3 `Alert` or `Badge`+text items from `actions`. No emoji status icons.

- [ ] **Step 2: SafeToSpendPanel**

- Large amount formatted CAD (`−$2,094` style for negatives)
- `Badge` for status (map DANGER→destructive, etc.)
- Headline
- `Accordion` “Why this number?” with breakdown lines
- If `advances.hasOutstanding`, muted footnote: outstanding advance amount+fee

- [ ] **Step 3: Compose on page with `buildDashboard`**

`app/page.tsx` (Server Component):

```tsx
type SearchParams = Promise<{ worker?: string; demo?: string }>

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams
  const workerId = sp.worker ?? DEFAULT_WORKER_ID
  const useDemo = sp.demo !== "0"
  const asOf = useDemo ? new Date(2026, 3, 28) : new Date()
  const payload = await buildDashboard(workerId, asOf)
  const store = await loadDataStore()
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <BrandHeader worker={payload.worker} />
      <WorkerControls
        workerIds={store.listWorkerIds()}
        workerId={workerId}
        demo={useDemo}
      />
      <ActionStrip actions={payload.actions} />
      <SafeToSpendPanel result={payload.safeToSpend} advances={payload.advances} />
    </main>
  )
}
```

- [ ] **Step 4: Visual check at demo defaults — DANGER hero visible without scroll on laptop**

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 11: Rent Week Radar + Bill vs Pay timeline UI

**Files:**
- Create: `components/dashboard/rent-week-radar.tsx`, `components/dashboard/bill-pay-timeline.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `RentWeek[]`, `BillPayCollision[]`

- [ ] **Step 1: RentWeekRadar**

`Card` with title “Rent Week Radar”. Flex row of week cells:

- Colored left border / background tint via semantic tokens (`data-status={week.status}`)
- Week start (`MMM d`)
- Net cashflow
- Buffer days

CSS in module or globals:

```css
[data-status="RED"] { /* danger token */ }
[data-status="YELLOW"] { /* amber token */ }
[data-status="GREEN"] { /* success token */ }
```

Optional: click week to show `negativeBalance` detail in a small text under the runway.

- [ ] **Step 2: BillPayTimeline**

For each collision:

- Visual track with due marker and pay marker; label gap days between
- Accessible list underneath with same info
- Empty: `Alert` success — “No bill/pay collisions in the next 14 days — you're aligned.”

- [ ] **Step 3: Two-column layout under hero on `lg`**

```tsx
<div className="grid gap-6 lg:grid-cols-2">
  <RentWeekRadar weeks={payload.rentWeeks} />
  <BillPayTimeline collisions={payload.collisions} />
</div>
```

- [ ] **Step 4: `npm run build` PASS; manual screenshot pass of all 5 views**

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 12: Docs, memory bank, Streamlit cutover

**Files:**
- Modify: `README.md`, `docs/product/demo-script.md`, `docs/product/product-spec.md` (UI notes), `memory-bank/activeContext.md`, `memory-bank/progress.md`, `memory-bank/techContext.md`, `CLAUDE.md` SYNC block
- Modify: `package.json` scripts already set
- Optional: add `scripts/sync_claude_summary.sh` update if present

**Interfaces:** none

- [ ] **Step 1: Rewrite README quick start**

```bash
npm install
npm run dev
npm run test
npm run build
```

Deploy: Vercel → root → framework Next.js. Ensure `data/*.csv` committed.

Remove Streamlit as primary; mention Python folder as historical reference only.

- [ ] **Step 2: Update demo script** to call out action strip at ~0:15 and timeline instead of `st.warning`.

- [ ] **Step 3: Update memory-bank**

- Phase: Next rewrite in progress / complete
- Stack: Next + shadcn + Vitest
- Tests: Vitest count
- Next: Vercel deploy + screenshots

- [ ] **Step 4: Run `./scripts/sync_claude_summary.sh` if exists, else manually refresh `CLAUDE.md` SYNC block**

- [ ] **Step 5: Do not delete Python yet** unless Vitest fully covers goldens and user asks; leave `src/shiftsurvival` but stop documenting it as the app entry.

- [ ] **Step 6: Commit** (only if user asked)

---

## Spec coverage checklist (self-review)

| Spec requirement | Task |
|------------------|------|
| Next App Router + Vercel | 1, 12 |
| TS calc ports 1:1 | 4–6 |
| Server CSV cache, no client 3MB | 3, 8–9 |
| Action strip + advance rules | 7, 10 |
| Safe to Spend + Why | 4, 10 |
| Rent runway | 5, 11 |
| Bill/pay timeline | 6, 11 |
| Worker + demo URL params | 9–10 |
| Vitest goldens | 4–8 |
| README / demo / memory bank | 12 |
| No fourth panel | 10–11 |
| Utility visual direction | 9–11 |
| Retire Streamlit as primary | 12 |

**Placeholder scan:** clean.

**Type consistency:** camelCase in TS DTOs (`amountCad`, `gapDays`); ISO date strings in payload; `Date` only inside calcs/loader.

---

## Execution handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-29-shiftsurvival-next-rewrite.md`.

**Two execution options:**

1. **Subagent-Driven (recommended)** — fresh subagent per task, review between tasks  
2. **Inline Execution** — execute tasks in this session with checkpoints  

Which approach?
