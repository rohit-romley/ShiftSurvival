# Task 6 Report: Bill vs Pay Collisions (TDD)

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Ported `compute_collisions` from Python to TypeScript as `computeCollisions`. Uses `obligationDueDate` from `lib/calculations/dates.ts` and config constants `COLLISION_LOOKAHEAD_DAYS` (14) and `DEFAULT_PAY_LAG_DAYS` (2). W-0001 on demo date (`2026-04-28`) returns ≥1 collision with `gapDays > 0`. Task 6 Vitest test passes.

## Files Created

| File | Purpose |
|------|---------|
| `lib/calculations/bill-pay-collision.ts` | `computeCollisions(data, asOf?)` → `BillPayCollision[]` |
| `tests-ts/bill-pay-collision.test.ts` | Golden: W-0001 has ≥1 collision on demo date with `gapDays > 0` |

## Port Details

### `computeCollisions`

- Horizon: `asOf + COLLISION_LOOKAHEAD_DAYS`
- For each obligation: `obligationDueDate(asOf, dueDayOfMonth)`; skip if due date beyond horizon
- Latest earning in `[asOf, dueDate]` with `netPayCad > 0`
- **No earning in window:** `expectedPayDate = dueDate + DEFAULT_PAY_LAG_DAYS` → collision
- **Earning found:** `expectedPayDate = workDate` if `paidSameDay === 1`, else `workDate + lag`; collision only when `expectedPayDate > dueDate`
- Results sorted by `dueDate` (ISO string)

### Date normalization

CSV `work_date` values parse as UTC midnight via `new Date("YYYY-MM-DD")`. `toCalendarDay` uses UTC date components so window comparisons match Python date semantics across timezones.

## Test Output

```
> vitest run tests-ts/bill-pay-collision.test.ts

 Test Files  1 passed (1)
      Tests  1 passed (1)

Exit code: 0
```

### Full suite note

`npm run test`: **14 passed, 1 failed** — `tests-ts/safe-to-spend.test.ts` (Task 4, out of scope; `safe-to-spend.ts` not modified per instructions).

## Deviations / Notes

1. **Test folder:** `tests-ts/bill-pay-collision.test.ts` (repo convention, not plan's `tests/unit/`).
2. **Untouched:** All other calc modules (`dates.ts`, `safe-to-spend.ts`, `rent-week-radar.ts`, etc.).
3. **No commit** — per instructions.

## Next Task Readiness

Task 7 can proceed: implement `action-advice.ts`. Task 8 `buildDashboard` can wire `computeCollisions(data, asOf)` once Tasks 4–7 are complete.
