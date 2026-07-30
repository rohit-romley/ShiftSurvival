# Adversarial Test Catalog

Registry of judge-simulator tests. Tier 0 = death knell (fail any → do not submit).

---

## Tier 0 — Death knell

### Innovation (INN-0.x)

| ID | Test | Pass |
|----|------|------|
| INN-0.1 | Blind label: <1 of 3 reviewers says "budget/Mint/expense tracker" | 0–1 budget labels |
| INN-0.2 | One-sentence uniqueness without "track spending" | Passes |
| INN-0.3 | Remove Radar + Collision — hero still daily-survival framed | Not monthly budget |

### Technical (TECH-0.x)

| ID | Test | Pass |
|----|------|------|
| TECH-0.1 | Switch worker 10× rapidly — no stale data, no crash | 10/10 clean |
| TECH-0.2 | Every on-screen number traces to formula + CSV column | 100% |
| TECH-0.3 | Change rent in CSV copy — Safe to Spend updates | Not hardcoded |
| TECH-0.4 | Worker with zero advances — no error | Graceful |
| TECH-0.5 | Fresh clone → install → run from README only | First try |

### Functional (FUNC-0.x)

| ID | Test | Pass |
|----|------|------|
| FUNC-0.1 | Cold start: hero visible <3s | Yes |
| FUNC-0.2 | All workers in dropdown load | All |
| FUNC-0.3 | Hero shows $ + status always | Always |
| FUNC-0.4 | Why? has ≥4 items, math closes | Yes |
| FUNC-0.5 | Radar ≥4 weeks with color + net | Yes |
| FUNC-0.6 | Collision panel: list or positive empty state | Never broken |
| FUNC-0.7 | 90s demo one take, no dead clicks | One take |

### Problem-Solution (PSF-0.x)

| ID | Test | Pass |
|----|------|------|
| PSF-0.4 | 5 screenshots tell problem→insight→proof without caption | Blind pass |
| PSF-0.1 | Submission names daily pay, fixed bills, timing | All present |
| PSF-0.2 | Removing category breakdown doesn't kill product | Core survives |

### Demo (DEMO-0.x)

| ID | Test | Pass |
|----|------|------|
| DEMO-0.2 | Hosted URL works at judging time | Live |
| DEMO-0.1 | README complete | Yes |

---

## Tier 1 — Scoring

### Innovation

| ID | Test | Pass |
|----|------|------|
| INN-1.2 | ≥2 unique fields drive UI (`paid_same_day`, `buffer_days`, `due_day_of_month`) | Yes |
| INN-1.3 | Bill collision feels non-obvious to 3 users | 3/3 |
| INN-1.4 | No panel is only category pie/bar chart | Zero |

### Technical

| ID | Test | Pass |
|----|------|------|
| TECH-1.1 | Hand-compute Safe to Spend W-0001 fixed date; app within 1% | Match |
| TECH-1.2 | Negative safe to spend shows DANGER, not silent $0 | Yes |
| TECH-1.3 | RED weeks match color rules | Consistent |
| TECH-1.4 | Collision: due Apr 1, pay lands Apr 3 → 2-day gap | Correct |
| TECH-1.5 | All same-day pay → no false collisions | 0 FP |
| TECH-1.6 | due_day=31 in February — no crash | Handled |
| TECH-1.7 | All 6 CSVs loaded and used | 6/6 |
| TECH-1.8 | Invalid worker_id handled | No crash |

### Functional

| ID | Test | Pass |
|----|------|------|
| FUNC-1.1 | Zero TODO/lorem/placeholder | 0 |
| FUNC-1.2 | Hosted URL matches local W-0001 hero | Match |

### Problem-Solution

| ID | Test | Pass |
|----|------|------|
| PSF-1.1 | Copy uses rent/shift/safe/buffer not SaaS jargon | On-brand |
| PSF-1.2 | Alberta/worker context visible | Yes |

### UX

| ID | Test | Pass |
|----|------|------|
| UX-0.1 | Hero readable without scroll 1280×720 | Yes |
| UX-0.3 | Each screenshot one focal point | Judge-ready |

### Demo

| ID | Test | Pass |
|----|------|------|
| DEMO-1.1 | Judge asks "where does $X come from?" — expand Why <10s | Yes |
| DEMO-1.2 | Switch W-0008 in <15s | Yes |

---

## Tier 2 — Win margin

| ID | Test | Pass |
|----|------|------|
| INN-2.1 | "Timing problem" frame in UI or README | Present |
| FUNC-2.1 | Click red week → explains why | Interactive |
| TECH-2.1 | calculations/ testable without Streamlit | Headless pytest |
| TECH-2.2 | Same worker + as_of → deterministic output | Identical |

---

## Malicious judge suite

| ID | Attack | Defense |
|----|--------|---------|
| MAL-1 | Random worker_id | App works |
| MAL-3 | Compare hero to weekly ending_balance | Explainable |
| MAL-5 | "Safe to spend is subjective" | Formulas public |

---

## Pool comparison

Blind lineup of 5 dashboards — ShiftSurvival must NOT rank top-2 "most generic."
