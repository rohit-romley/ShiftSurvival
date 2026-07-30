# Test Plan Summary

**Full catalog:** `docs/testing/test-catalog.md`  
**Priority:** `docs/testing/test-priority.md`  
**Traceability:** `docs/testing/traceability-matrix.md`

## Tier 0 (must pass before submit)

| ID | Status | Notes |
|----|--------|-------|
| TECH-0.3 | pass | No hardcoded hero — formula-driven |
| FUNC-0.7 | pending | One-take 90s demo |
| INN-0.1 | pending | Blind label test |
| PSF-0.4 | pending | screenshot story |
| DEMO-0.2 | pending | hosted URL live (Vercel) |

## Implemented Vitest files (primary)

| File | Tests | Status |
|------|-------|--------|
| `tests-ts/config.test.ts` | 1 | pass |
| `tests-ts/loader.test.ts` | 1 | pass |
| `tests-ts/smoke.test.ts` | 1 | pass |
| `tests-ts/safe-to-spend.test.ts` | 1 | pass |
| `tests-ts/rent-week-radar.test.ts` | 1 | pass |
| `tests-ts/bill-pay-collision.test.ts` | 1 | pass |
| `tests-ts/action-advice.test.ts` | 9 | pass |
| `tests-ts/dashboard.test.ts` | 2 | pass |

**Total: 17 passed (Vitest)**

Run: `npm run test`

## Implemented pytest files (Python reference)

| File | Tests | Status |
|------|-------|--------|
| `tests/unit/test_data_loader.py` | 4 | pass |
| `tests/unit/test_safe_to_spend.py` | 2 | pass |
| `tests/unit/test_rent_week_radar.py` | 2 | pass |
| `tests/unit/test_bill_collision.py` | 2 | pass |
| `tests/integration/test_worker_pipeline.py` | 1 | pass |

**Total: 11 passed, 0 skipped (pytest)**

Run: `pytest tests/ -v`
