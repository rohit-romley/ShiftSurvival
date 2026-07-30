# Task 10 Report: Action Strip + Safe to Spend UI

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Implemented the action strip and Safe to Spend hero panel, and wired `app/page.tsx` to `buildDashboard` with URL-driven `worker` / `demo` search params. Demo defaults (`W-0001`, `2026-04-28`) render DANGER hero (−$2,094), three action directives, and outstanding-advance footnote. Utility-survival styling uses semantic tokens (destructive / warning / success); CAD negatives use Unicode minus (−$X).

## Files Created / Modified

| File | Change |
|------|--------|
| `lib/format-cad.ts` | Shared CAD formatters: hero (whole dollars), breakdown (2 dp), general |
| `components/dashboard/action-strip.tsx` | “What should I do today?” — 1–3 shadcn Alert + Badge directives, no emoji |
| `components/dashboard/safe-to-spend.tsx` | Hero amount, status Badge, headline, “Why this number?” Accordion, advance footnote |
| `app/page.tsx` | Server Component: `searchParams` → `buildDashboard` → BrandHeader, WorkerControls, ActionStrip, SafeToSpendPanel |

## UI Behavior

### ActionStrip

- Section title: **What should I do today?**
- Renders up to 3 `ActionAdvice` items in a responsive grid
- `dont_spend` → destructive Alert + Badge
- `gap` → warning-tinted Alert + outline Badge
- `advance` → secondary Badge
- No emoji or icon status markers

### SafeToSpendPanel

- Card with status-colored ring (destructive / warning / success)
- Hero amount in IBM Plex Mono (`formatCadHero` → e.g. `−$2,094`)
- Status Badge: DANGER/CRITICAL → destructive; TIGHT → warning; OK → success tint
- Headline from calc payload
- Accordion **Why this number?** lists breakdown lines with signed CAD amounts
- Muted footnote when `advances.hasOutstanding`: amount + fee

### Page wiring

- `demo !== "0"` → `asOf = new Date(2026, 3, 28)`; else today
- Invalid `worker` param falls back to `DEFAULT_WORKER_ID`
- Preserves Task 9 theme, layout, BrandHeader, WorkerControls

## Build & Test

```
> npm run build
✓ Compiled successfully
Route (app): ƒ / (dynamic)

> npm run test
Test Files  8 passed (8)
Tests       17 passed (17)
```

Exit codes: **0** for both.

## Deviations / Notes

- Added `lib/format-cad.ts` (not in plan file list) to centralize −$X formatting for hero, breakdown, and footnote — matches Python `_format_cad` behavior.
- Task 11 will add Rent Week Radar + Bill vs Pay timeline below the hero in a two-column grid.
