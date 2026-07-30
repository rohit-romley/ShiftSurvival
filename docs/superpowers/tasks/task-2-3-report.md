# Tasks 2 & 3 Report: Config, Types, CSV Loader

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Task 2 adds shared configuration constants and dashboard TypeScript types ported from Python `config.py` and `models.py`. Task 3 implements a CSV data loader with module-level cache, `DataStore` class, and snake_case → camelCase row mapping for all 6 datasets under `data/`. Vitest suite passes (3 tests: smoke, config, loader).

## Task 2: Config + Shared Types

### Files Created

| File | Purpose |
|------|---------|
| `lib/config.ts` | `ROOT_DIR`, `DATA_DIR`, demo defaults, status thresholds, calc windows |
| `lib/types.ts` | `SpendStatus`, `WeekStatus`, row types, `WorkerData`, `DashboardPayload` |
| `tests-ts/config.test.ts` | Verifies `DEFAULT_WORKER_ID`, `DEMO_AS_OF`, `STATUS_OK` |

### Config Constants (from Python `config.py` + plan)

- **Defaults:** `DEFAULT_WORKER_ID = "W-0001"`, `BACKUP_DEMO_WORKER_ID = "W-0008"`, `DEMO_AS_OF = "2026-04-28"`
- **Status thresholds:** `STATUS_OK = 100`, `STATUS_TIGHT = 25`, `STATUS_CRITICAL = 0`
- **Safe to Spend windows:** `EARNINGS_FORECAST_DAYS = 3`, `OBLIGATIONS_LOOKAHEAD_DAYS = 7`, `EARNINGS_ROLLING_DAYS = 14`, `ESSENTIAL_BURN_LOOKBACK_DAYS = 30`
- **Collision / rent:** `COLLISION_LOOKAHEAD_DAYS = 14`, `DEFAULT_PAY_LAG_DAYS = 2`, `RENT_WEEK_MIN_BUFFER_DAYS = 3`

### Types Exported

Dashboard DTOs (`SafeToSpendResult`, `RentWeek`, `BillPayCollision`, `AdvanceInsight`, `ActionAdvice`, `DashboardPayload`) plus CSV row types (`TransactionRow`, `EarningsRow`, `ObligationRow`, `WeeklyCashflowRow`, `AdvanceRow`, `WorkerProfile`, `WorkerData`).

## Task 3: CSV Data Loader

### Files Created

| File | Purpose |
|------|---------|
| `lib/data/loader.ts` | `DataStore` class, `loadDataStore()` with module cache |
| `tests-ts/loader.test.ts` | Verifies W-0001 has all 6 tables populated |

### CSV → Type Mapping

| CSV File | Row Type | Key field mappings |
|----------|----------|-------------------|
| `workers.csv` | `WorkerProfile` | `worker_id` → `workerId`, `rent_burden_band` → `rentBurdenBand`, `pay_type` → `payType` |
| `daily_earnings.csv` | `EarningsRow` | `work_date` → `workDate`, `net_pay_cad` → `netPayCad`, `paid_same_day` → `paidSameDay` |
| `transactions.csv` | `TransactionRow` | `txn_ts` → `txnTs`, `is_essential` → `isEssential`, `running_balance_cad` → `runningBalanceCad` |
| `recurring_obligations.csv` | `ObligationRow` | `due_day_of_month` → `dueDayOfMonth` |
| `weekly_cashflow_summary.csv` | `WeeklyCashflowRow` | `week_start` → `weekStart`, `buffer_days_estimate` → `bufferDaysEstimate` (null if empty), `negative_balance_flag` → `negativeBalanceFlag` |
| `earned_wage_advances.csv` | `AdvanceRow` | `requested_at` → `requestedAt`, `reason_code` → `reasonCode` |

### DataStore API

- `loadDataStore(): Promise<DataStore>` — reads all CSVs once, caches singleton
- `listWorkerIds(): string[]` — sorted worker IDs from `workers.csv`
- `getWorkerData(workerId: string): WorkerData` — filters all tables for one worker; throws on unknown ID

### Loader Test Assertions (W-0001)

- `transactions.length > 0`
- `dailyEarnings.length > 0`
- `obligations.length > 0`
- `weeklyCashflow.length > 0`
- `advances.length > 0`
- `worker.city` is truthy (Calgary)

## Test Output

```
> vitest run

 RUN  v4.1.10 /Users/rromley/Projects/CursorCalgary

 Test Files  3 passed (3)
      Tests  3 passed (3)
   Duration  361ms

Exit code: 0
```

## Deviations / Notes

1. **Test folder:** Tests placed in `tests-ts/` (not plan's `tests/unit/`) per Task 1 convention to avoid Python pytest collision.
2. **Python config gap:** `ESSENTIAL_BURN_LOOKBACK_DAYS = 30` included per plan (not present in current `config.py`; will be used by Task 4 Safe to Spend calc).
3. **No commit** — per instructions.
4. **Python code untouched** — `src/shiftsurvival/` remains as reference.
5. **Calculations not implemented** — deferred to Tasks 4–8.

## Next Task Readiness

Task 4 can proceed: `lib/calculations/dates.ts`, `lib/calculations/safe-to-spend.ts`, and golden test against W-0001 demo date.
