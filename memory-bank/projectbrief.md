# Project Brief — ShiftSurvival

## Event

Hackathon (~2 hours build). Goal: win on judging criteria (Innovation, Technical Execution, Functional Completeness, Problem-Solution Fit).

## Product

**ShiftSurvival:** daily survival dashboard for Alberta shift workers.

Surfaces:

1. **Action strip** — “What should I do today?” (don’t spend / bill gap / advance bridge)
2. **Safe to Spend Today** — hero metric with Why breakdown
3. **Rent Week Radar** — weekly survival runway (not monthly budget)
4. **Bill vs Pay Timing** — collision when bills hit before pay lands

Still ≤3 main panels + action strip (no fourth panel).

## Constraints

- Stack (primary): Next.js App Router + TypeScript + shadcn/ui + Vitest; deploy on Vercel
- Stack (reference): Python/Streamlit in `src/shiftsurvival/` for formula parity
- Data: 6 CSVs in `data/` (including wage advances used in action advice)
- Deliverables: hosted URL, 5 screenshots, public GitHub, demo script
- No scope creep: 3 panels + action strip, 1 demo path (W-0001)

## Success criteria

- All Tier 0 checks pass (`tests/rubric/tier0_gate.md`)
- Vitest goldens green (`npm run test` — 17/17)
- One-take 90s demo works
- Submission tells a clear "timing problem, not budgeting problem" story
