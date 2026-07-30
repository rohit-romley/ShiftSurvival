# ShiftSurvival

Shift workers earn a different amount every day but owe rent on the same date every month. **ShiftSurvival** answers what bank apps ignore:

1. **How much can I safely spend today?**
2. **Which weeks will break me before rent?**
3. **When are bills due before my pay actually lands?**

Built for a hackathon on real Alberta worker data (shift earnings, transactions, obligations, weekly cashflow, wage advances).

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm run test     # Vitest — 17 tests
npm run build    # production build
```

Default demo: open `/` or `/?worker=W-0001&demo=1` (as-of **2026-04-28**).

## Deploy to Vercel

1. Push this repo to **GitHub**
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Framework preset: **Next.js** (root directory `.`)
4. Deploy — no env vars required for the CSV demo

Ensure `data/*.csv` files are committed (required at runtime).

## Architecture

```
data/*.csv  →  lib/data/loader.ts  →  lib/calculations/  →  components/dashboard/  →  Next.js App Router
```

- Server Components load and cache CSVs; pure TypeScript calculations in `lib/calculations/`
- URL params: `worker` (default `W-0001`), `demo` (`1` = fixed demo date)
- UI: shadcn/ui + Tailwind CSS v4 (utility-survival theme)

See `docs/architecture/data-model.md` for CSV schemas and join keys.

## Python reference (historical)

The original Streamlit prototype remains in `src/shiftsurvival/` for formula reference and pytest goldens. It is **not** the primary app entry.

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
streamlit run src/shiftsurvival/app.py   # legacy UI
pytest tests/ -v                         # 11 Python tests
```

## Documentation

| Doc | Purpose |
|-----|---------|
| [Product spec](docs/product/product-spec.md) | Features, formulas, panels, UI components |
| [Demo script](docs/product/demo-script.md) | 90-second finals pitch |
| [Test catalog](docs/testing/test-catalog.md) | Adversarial judge tests |
| [Submission checklist](docs/judging/submission-checklist.md) | Hackathon submit |

## Judging alignment

Innovation + Technical Execution + Functional Completeness + Problem-Solution Fit. See `docs/judging/criteria-map.md`.

## License

Hackathon project — see event terms.
