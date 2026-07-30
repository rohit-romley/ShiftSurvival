# Data Model

## CSV files (`data/`)

### workers.csv

| Column | Use |
|--------|-----|
| `worker_id` | Primary key |
| `city`, `province`, `occupation` | Profile strip |
| `pay_type`, `typical_daily_net_cad`, `income_volatility` | Context |
| `rent_burden_band` | Demo storytelling |

### daily_earnings.csv

| Column | Use |
|--------|-----|
| `worker_id`, `work_date` | Filter, forecast |
| `net_pay_cad`, `hours_worked`, `tips_cad` | Safe to Spend forecast |
| `paid_same_day`, `pay_method` | Bill vs Pay collision lag |

### transactions.csv

| Column | Use |
|--------|-----|
| `worker_id`, `txn_ts` | Filter, sort |
| `direction`, `amount_cad`, `is_essential` | Burn rate |
| `running_balance_cad` | Current balance |

### recurring_obligations.csv

| Column | Use |
|--------|-----|
| `worker_id`, `name`, `category` | Obligation list |
| `amount_cad`, `due_day_of_month` | Safe to Spend, collisions |
| `essential` | Priority |

### weekly_cashflow_summary.csv

| Column | Use |
|--------|-----|
| `worker_id`, `week_start` | Rent Week Radar |
| `net_cashflow_cad`, `buffer_days_estimate` | Week colors |
| `negative_balance_flag` | RED weeks |

### earned_wage_advances.csv

| Column | Use |
|--------|-----|
| `worker_id`, `amount_cad`, `fee_cad` | Optional stress signal / v2 |
| `reason_code`, `status` | Context |

## Join key

All tables join on `worker_id`.

## Transaction ↔ earnings link

`transactions.notes` may contain `linked_earnings_id=E-XXXXX` for income credits.
