# System Patterns

## Architecture

Clean separation (Next.js primary):

```
data/*.csv
    → lib/data/loader.ts        Load, cache, filter by worker_id
    → lib/calculations/*        Pure TS — no React/Next imports
    → lib/calculations/build-dashboard.ts
    → components/dashboard/*    Presentational UI (shadcn)
    → app/page.tsx              Server orchestration + URL params
```

Python/Streamlit under `src/shiftsurvival/` is **reference only** (formula + pytest goldens).

## Module boundaries

| Module | Responsibility |
|--------|----------------|
| `lib/config.ts` | Paths, thresholds, status bands, demo defaults |
| `lib/types.ts` | Shared DTOs (`DashboardPayload`, row types) |
| `lib/data/loader.ts` | Load all 6 CSVs, expose per-worker slices |
| `lib/calculations/safe-to-spend.ts` | Hero metric + breakdown line items |
| `lib/calculations/rent-week-radar.ts` | Week colors, net cashflow |
| `lib/calculations/bill-pay-collision.ts` | Due date vs pay landing collisions |
| `lib/calculations/action-advice.ts` | Advance insight + 1–3 action directives |
| `lib/calculations/build-dashboard.ts` | Compose `DashboardPayload` |
| `components/dashboard/*` | Render only — no business logic |
| `components/ui/*` | shadcn primitives |

## Data flow

```
?worker=&demo= → loadDataStore → buildDashboard → DashboardPayload → UI
```

## Status bands (Safe to Spend)

- **OK:** >= $100
- **TIGHT:** $25–99
- **CRITICAL:** $0–24
- **DANGER:** < $0

## Rent week colors

- **GREEN:** `netCashflowCad > 0` AND `bufferDays >= 3`
- **YELLOW:** `netCashflowCad > 0` BUT `bufferDays < 3`
- **RED:** `netCashflowCad < 0` OR `negativeBalance == true`

## Conventions

- Pure calcs: no React/Next imports in `lib/calculations/`
- Date-only CSV fields parse as local calendar dates (avoid UTC midnight shift)
- Fixed `asOf` injectable for deterministic tests / demo date
- Vitest tests live in `tests-ts/` (Python pytest stays in `tests/`)
- Semantic Tailwind tokens; no emoji-as-status
