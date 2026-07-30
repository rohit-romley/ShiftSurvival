# Task 7 Report: Advance Insight + Action Advice

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Implemented pure TypeScript advance selection and action advice builders per spec §5.2. `selectAdvanceInsight()` deterministically picks outstanding → recent (30-day window) → median → none. `buildActions()` emits up to 3 directives in severity order: don't spend (CRITICAL/DANGER), nearest bill gap, advance bridge. All 9 Task 7 Vitest cases pass.

## Files Created

| File | Purpose |
|------|---------|
| `lib/calculations/action-advice.ts` | `selectAdvanceInsight()`, `buildActions()` |
| `tests-ts/action-advice.test.ts` | 9 tests covering selection rules and action ordering |

## `selectAdvanceInsight(advances, asOf)`

Advance selection (deterministic):

1. **outstanding** — `status === "outstanding"` and `requestedAt <= asOf` (latest row if several); sets `hasOutstanding: true`
2. **recent** — any advance with `requestedAt` within 30 days before `asOf` (latest row)
3. **median** — median `amountCad` and `feeCad` across all historical advances (even count averages two middles)
4. **none** — no advances; `amountCad` / `feeCad` null

## `buildActions(safe, collisions, advancesInsight)`

Action order (max 3):

| Priority | Condition | Label | Detail |
|----------|-----------|-------|--------|
| 1 | `status === CRITICAL` or `DANGER` | Don't spend | Spend $0 beyond essentials today. |
| 2 | collision with `gapDays > 0` (nearest by `dueDate`) | Bill gap: {n} days | {name} due {due} before pay lands {pay}. |
| 3 | `selection !== "none"` | Bridge with advance ≈ ${amount} + ${fee} | Detail varies by selection (outstanding / recent / median) |

## Test Output

```
> vitest run tests-ts/action-advice.test.ts

 Test Files  1 passed (1)
      Tests  9 passed (9)
   Duration  148ms

Exit code: 0
```

Full suite (`npm run test`): **14/15 passed**. One pre-existing failure in `tests-ts/safe-to-spend.test.ts` (Task 4 golden amount drift −$2,132.51 vs −$2,094.48) — outside Task 7 scope.

## Deviations / Notes

- Test path uses `tests-ts/` per repo vitest config (plan listed `tests/unit/`).
- No React/Next imports; uses shared `dates.ts` helpers for calendar-day comparisons.
- Ready for Task 8 `buildDashboard` composer integration.
