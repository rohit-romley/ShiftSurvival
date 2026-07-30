# Product Spec — ShiftSurvival

## Panels

### 1. Safe to Spend Today (hero)

**Formula:**

```
safe_to_spend = current_balance
              + expected_earnings(next_3_days)
              - obligations_due(next_7_days)
              - essential_daily_burn × days_ahead
```

| Input | Source |
|-------|--------|
| `current_balance` | Last `transactions.running_balance_cad` for worker |
| `expected_earnings` | Rolling avg `daily_earnings.net_pay_cad` (last 14 days) |
| `obligations_due` | `recurring_obligations` where due within 7 days |
| `essential_daily_burn` | Avg essential debits (`is_essential=1`) per day from transactions |

**Status bands:** OK (≥$100), TIGHT ($25–99), CRITICAL ($0–24), DANGER (<$0)

**UI:** Hero dollar amount, status color, expandable "Why?" breakdown (≥4 line items).

### Action strip (above hero)

**Data:** `buildActions()` from safe-to-spend status, bill/pay collisions, and advance insight.

**Order:** `dont_spend` (if CRITICAL/DANGER) → nearest collision `gap` → `advance` if selection ≠ `none`. Max 3 items.

**UI:** Horizontal strip titled **"What should I do today?"** — shadcn `Alert` + `Badge` per action. No emoji status icons.

### 2. Rent Week Radar

**Data:** `weekly_cashflow_summary` filtered by `worker_id`

**Colors:**

- GREEN: `net_cashflow_cad > 0` AND `buffer_days_estimate >= 3`
- YELLOW: `net_cashflow_cad > 0` AND `buffer_days_estimate < 3`
- RED: `net_cashflow_cad < 0` OR `negative_balance_flag == 1`

**UI:** 4–6 weeks with color, net cashflow, optional click for detail. shadcn `Card` + `Badge`; status tints via `data-status` CSS tokens (GREEN/YELLOW/RED).

### 3. Bill vs Pay Timing

**Logic:** For obligations in next 14 days, compare `due_day_of_month` to expected pay landing from `daily_earnings`:

- If `paid_same_day == 1`: pay lands on `work_date`
- If `paid_same_day == 0`: pay lands `work_date + lag` (default 2 days for e-transfer/cash)

**Collision:** `due_date < expected_pay_date` → flag with gap in days.

**UI:** Visual timeline per collision (due marker → gap bar → pay marker) plus accessible list fallback. shadcn `Card` + `Alert` (success empty state). Positive empty state: "No bill/pay collisions in the next 14 days — you're aligned."

## UI stack (Next.js)

| Area | shadcn components |
|------|-------------------|
| Worker controls | `Select`, `Switch`, `Label`, `Card` |
| Action strip | `Alert`, `Badge` |
| Safe to Spend | `Card`, `Badge`, `Accordion` |
| Rent Week Radar | `Card`, `Badge` |
| Bill vs Pay | `Card`, `Alert` |

**Theme:** utility-survival — cool slate background, IBM Plex Sans/Mono, semantic danger/amber/success tokens. Status via shadcn variants (`destructive`, `outline`, `secondary`) before custom colors. No purple gradients, no emoji-as-status.

**Routing:** `/?worker=W-0001&demo=1` — Server Component loads CSVs, runs calcs, passes `DashboardPayload` to dashboard components.

## Worker profile strip

From `workers.csv`: occupation, city, `rent_burden_band`, `pay_type`.

## Default demo worker

**W-0001** — moving helper, Calgary, severe rent burden.

## Out of scope

- Login / auth
- ML forecasts
- Shift-offer input ("worth it?" calculator)
- More than 3 main panels
