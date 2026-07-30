# Task 5 Report: Rent Week Radar (TDD)

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Ported `compute_rent_weeks` from Python to TypeScript as `computeRentWeeks`. Classification rules match the Python reference 1:1. W-0001 on demo date (`2026-04-28`) returns at least one RED week. Task 5 Vitest test passes.

## Files Created

| File | Purpose |
|------|---------|
| `lib/calculations/rent-week-radar.ts` | `computeRentWeeks(data, limit?, asOf?)` → `RentWeek[]` |
| `tests-ts/rent-week-radar.test.ts` | Golden: W-0001 has ≥1 RED week on demo date |

## Port Details

### `computeRentWeeks`

- Sorts `weeklyCashflow` by `weekStart` ascending
- When `asOf` provided: keeps rows where `weekStart <= asOf + 7 days` (calendar dates via `startOfDay` / `addDays`)
- Takes last `limit` rows (default 6)
- Maps each row to `RentWeek` with ISO `weekStart` via `toISODate`

### Classification (`classifyWeek`)

| Condition | Status |
|-----------|--------|
| `netCashflowCad < 0` OR `negativeBalanceFlag === 1` | RED |
| `netCashflowCad > 0` AND `bufferDays >= RENT_WEEK_MIN_BUFFER_DAYS` (3) | GREEN |
| `netCashflowCad > 0` AND (`bufferDays === null` OR `bufferDays < 3`) | YELLOW |
| `netCashflowCad === 0` | YELLOW |

## Test Output

```
> vitest run tests-ts/rent-week-radar.test.ts

 Test Files  1 passed (1)
      Tests  1 passed (1)

Exit code: 0
```

### Full suite note

`npm run test` (all files): **4 passed, 1 failed** — `tests-ts/bill-pay-collision.test.ts` (Task 6, out of scope; `bill-pay-collision.ts` not modified per instructions).

## Deviations / Notes

1. **Test folder:** `tests-ts/rent-week-radar.test.ts` (repo convention, not plan's `tests/unit/`).
2. **Untouched:** `safe-to-spend.ts`, `bill-pay-collision.ts` — not modified.
3. **No commit** — per instructions.

## Next Task Readiness

Task 6 can proceed: fix/implement `bill-pay-collision.ts` to green its test. Task 8 `buildDashboard` can wire `computeRentWeeks(data, 6, asOf)` once Tasks 4–7 are complete.
