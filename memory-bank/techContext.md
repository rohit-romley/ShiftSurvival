# Tech Context

## Stack (primary)

- **Next.js** 16 (App Router)
- **React** 19 + **TypeScript**
- **Tailwind CSS** v4 + **shadcn/ui**
- **Vitest** (unit + integration tests in `tests-ts/`)
- **csv-parse** (server-side CSV loading)

## Stack (reference)

- Python 3.11+, Streamlit, pandas, pytest — `src/shiftsurvival/` retained for formula reference and pytest goldens

## Paths

- Data: `data/*.csv` (repo root relative)
- App entry: `app/page.tsx` (Next.js)
- Calculations: `lib/calculations/` (pure TS, no React imports)
- Data loader: `lib/data/loader.ts`
- Dashboard UI: `components/dashboard/`
- shadcn primitives: `components/ui/`
- Vitest: `tests-ts/**/*.test.ts`
- Legacy Python app: `src/shiftsurvival/app.py`
- Python pytest: `tests/` (unit + integration)

## Commands

```bash
# Setup
npm install

# Run app
npm run dev          # http://localhost:3000

# Tests
npm run test         # Vitest — 17 tests in tests-ts/
npm run test:watch

# Production
npm run build
npm run start

# Legacy Python (reference)
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
streamlit run src/shiftsurvival/app.py
pytest tests/ -v
```

## Deployment

- **Target:** Vercel
- Framework: Next.js (root directory `.`)
- No secrets required (CSV-only demo)
- Ensure `data/*.csv` committed

## URL state

- `/?worker=W-0001` — worker selection (default W-0001)
- `/?demo=1` — fixed as-of date 2026-04-28 (default on unless `demo=0`)

## Environment

- No secrets required for local demo (CSV-only)

## Hosted URL

- (not deployed yet)
