# ShiftSurvival — Agent Instructions

## Start of every session (mandatory)

1. Read `memory-bank/activeContext.md` and `memory-bank/progress.md`
2. Read `docs/product/product-spec.md` if implementing features
3. Read `docs/testing/test-priority.md` if writing tests

## Project

- **Product:** ShiftSurvival — daily survival dashboard for shift workers
- **Stack (primary):** Next.js 16 App Router, React, TypeScript, Tailwind v4, shadcn/ui, Vitest
- **Stack (reference):** Python 3.11+, Streamlit, pandas, pytest in `src/shiftsurvival/`
- **Run:** `npm run dev` → http://localhost:3000
- **Test:** `npm run test` (Vitest in `tests-ts/`)
- **Build:** `npm run build`

## Architecture

- Business logic ONLY in `lib/calculations/` (no React/Next imports in calcs)
- All 6 CSVs loaded server-side via `lib/data/loader.ts` from `data/`
- Dashboard UI in `components/dashboard/`; shadcn primitives in `components/ui/`
- URL state: `/?worker=W-0001&demo=1` (default demo date `2026-04-28`)
- Default demo worker: `W-0001`

## Memory protocol (mandatory end of session)

After any feature, test, or doc change, update:

- `memory-bank/activeContext.md` — what changed, what's next, blockers
- `memory-bank/progress.md` — check off completed items
- `memory-bank/testPlan.md` — test IDs implemented vs pending

Then refresh the `CLAUDE.md` block between `<!-- SYNC:START -->` and `<!-- SYNC:END -->`.

## Testing gates

- Never mark a task done without running relevant Vitest (`npm run test`)
- Before submission: all Tier 0 tests in `tests/rubric/tier0_gate.md` must pass
- See `docs/testing/traceability-matrix.md` for criterion mapping
- Python pytest in `tests/` is reference parity only

## Judging alignment

See `memory-bank/judgingCriteria.md` and `docs/judging/criteria-map.md`. Every feature must map to a rubric criterion.

## Do not

- Hardcode hero values per worker
- Put business logic in UI components
- Commit secrets or `.env` with keys
- Expand beyond three panels + action strip without updating the product spec

<!-- Learned sections below are auto-maintained by continual-learning plugin -->
