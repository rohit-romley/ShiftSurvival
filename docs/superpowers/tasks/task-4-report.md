# Task 4 Report: Safe to Spend Calculation (TDD)

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Ported Python `compute_safe_to_spend` to TypeScript as `computeSafeToSpend` in `lib/calculations/safe-to-spend.ts`. Golden test for W-0001 on demo date `2026-04-28` passes: amount ≈ −$2,094.48 (within 5%), status `DANGER`, breakdown ≥ 4 lines. Added `toUtcCalendarIso` to `lib/calculations/dates.ts` to fix timezone drift on CSV date-only fields (`work_date`). Full Vitest suite green (15 tests).

## Files Created / Modified

| File | Action | Purpose |
|------|--------|---------|
| `lib/calculations/safe-to-spend.ts` | Created | Pure calc: balance, earnings forecast, obligations, essentials reserve, status, headline, breakdown |
| `tests-ts/safe-to-spend.test.ts` | Created | Golden test W-0001 @ `new Date(2026, 3, 28)` |
| `lib/calculations/dates.ts` | Modified | Added `toUtcCalendarIso()` for date-only CSV fields parsed as UTC midnight |

## Formula (1:1 from Python)

```
amount = balance + expectedEarnings − obligationsDue − (essentialDailyBurn × 7)
```

| Component | Logic |
|-----------|-------|
| **Balance** | Latest `runningBalanceCad` where `txnDate ≤ asOf` (by `txnTs`) |
| **Expected earnings** | Sum `netPayCad` in 14-day window ending `asOf` ÷ 14 × 3 |
| **Obligations due** | Sum obligations with next due date in `[asOf, asOf+7]` via `obligationDueDate` |
| **Essential burn** | Essential debits in `(asOf−30, asOf]` ÷ 30; reserve = burn × 7 |
| **Status** | OK ≥ $100, TIGHT ≥ $25, CRITICAL ≥ $0, else DANGER |
| **Headline** | Nearest housing obligation timing copy |

## Golden Test Results (W-0001, 2026-04-28)

| Assertion | Result |
|-----------|--------|
| `amountCad` ≈ −2094.48 (within 5%) | PASS |
| `status` = `DANGER` | PASS |
| `breakdown.length` ≥ 4 | PASS (4 lines) |

Breakdown labels match Python: Balance now, Expected earnings (3 days), Upcoming bills (7 days), Daily essentials reserve.

## Test Output

```
> vitest run

 Test Files  7 passed (7)
      Tests  15 passed (15)
   Duration  ~425ms

Exit code: 0
```

## Deviations / Notes

1. **Test folder:** `tests-ts/safe-to-spend.test.ts` (Task 1 convention).
2. **`dates.ts` pre-existed** from prior work; extended with `toUtcCalendarIso` only — no duplicate `obligationDueDate` / `toISODate`.
3. **TZ fix:** `work_date` CSV values parse as UTC midnight in JS; earnings window uses `toUtcCalendarIso`; transaction timestamps use local `toISODate`.
4. **Demo date:** Test uses `new Date(2026, 3, 28)` (0-indexed month) per plan.
5. **No commit** — per instructions.

## Next Task Readiness

Task 5 (Rent Week Radar) can proceed using the same calendar-date comparison patterns.
