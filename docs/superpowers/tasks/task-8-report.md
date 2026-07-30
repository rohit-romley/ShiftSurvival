# Task 8 Report: `buildDashboard` Composer

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Implemented the dashboard composer that wires loader + all five calculation modules into a single `DashboardPayload`. Integration tests confirm W-0001 demo payload shape and worker switching. Full Vitest suite: **17/17 passed**.

## Files Created

| File | Purpose |
|------|---------|
| `lib/calculations/build-dashboard.ts` | `buildDashboard(workerId, asOf)` → `DashboardPayload` |
| `tests-ts/dashboard.test.ts` | 2 integration tests per plan |

## `buildDashboard(workerId, asOf)`

Async composer flow:

1. `loadDataStore()` → `getWorkerData(workerId)`
2. `computeSafeToSpend(data, asOf)`
3. `computeRentWeeks(data, 6, asOf)`
4. `computeCollisions(data, asOf)`
5. `selectAdvanceInsight(data.advances, asOf)`
6. `buildActions(safeToSpend, collisions, advances)`
7. Return `{ worker, asOf: toISODate(asOf), safeToSpend, rentWeeks, collisions, advances, actions }`

Pure calc imports only; no React/Next dependencies.

## Test Output

```
> vitest run

 Test Files  8 passed (8)
      Tests  17 passed (17)
   Duration  678ms

Exit code: 0
```

Integration cases:

- **W-0001 demo payload** — `status === "DANGER"`, rent weeks present, actions non-empty, correct worker id
- **Worker switch** — second worker id differs from W-0001 profile

## Deviations / Notes

- Test path uses `tests-ts/` per repo vitest config (plan listed `tests/integration/`).
- Ready for Task 9–10 UI composition (`app/page.tsx` + dashboard components).
