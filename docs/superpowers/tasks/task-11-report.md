# Task 11 Report: Rent Week Radar + Bill vs Pay Timeline UI

**Date:** 2026-07-29  
**STATUS:** DONE

## Summary

Implemented the two lower dashboard panels for the Next.js rewrite. `RentWeekRadar` renders a horizontal week runway with GREEN/YELLOW/RED status via `data-status` attributes, semantic token tints, and text badges (no emoji-only status). `BillPayTimeline` shows due-vs-pay collision tracks with gap labels, an accessible list fallback, and a success empty state when no collisions exist. The home page now calls `buildDashboard` and composes both panels in a two-column grid on `lg` breakpoints.

## Files Modified / Created

| File | Change |
|------|--------|
| `components/dashboard/rent-week-radar.tsx` | Client Card: horizontal week cells, status badges, click-to-reveal negative-balance detail |
| `components/dashboard/bill-pay-timeline.tsx` | Server Card: visual due/pay tracks, accessible collision list, success Alert empty state |
| `app/page.tsx` | Wired `buildDashboard`; added `lg:grid-cols-2` grid for radar + timeline |
| `app/globals.css` | `.week-cell[data-status]` rules using `--destructive`, `--warning`, `--success` tokens |

## UI Behavior

### Rent Week Radar

- Title: "Rent Week Radar"
- Each week cell shows: status badge (GREEN/YELLOW/RED), week start (`MMM d`), net cashflow (CAD), buffer days
- Left border + background tint from semantic tokens via `data-status`
- Click a week to toggle detail text about negative balance vs. buffer pressure
- Empty state when no weekly cashflow rows

### Bill vs Pay

- Title: "Bill vs Pay"
- Per collision: visual track with red due marker, amber gap bar, green pay marker
- Accessible `<ul>` list mirrors collision details with `<time dateTime>` elements
- Empty state: success-styled Alert — "No bill/pay collisions in the next 14 days — you're aligned."

## Page Composition

```tsx
<div className="grid gap-6 lg:grid-cols-2">
  <RentWeekRadar weeks={payload.rentWeeks} />
  <BillPayTimeline collisions={payload.collisions} />
</div>
```

Placed below ActionStrip + SafeToSpendPanel hero. Task 10 panels preserved in page composition.

## Verification

```bash
npm run build   # exit 0
npm run test    # 17/17 Vitest passing
```

### W-0001 demo date (2026-04-28)

- Rent weeks include at least one RED status (calc golden)
- Collisions include ≥1 entry with gapDays > 0 (calc golden)

## Deviations / Notes

- `RentWeekRadar` is a client component for optional week-click detail; all data still comes from server `buildDashboard`.
- Success empty state uses Alert with success token classes (shadcn Alert has no built-in success variant).
- Page composes full dashboard: ActionStrip, SafeToSpendPanel, then 2-col radar/timeline grid.
