# Architecture Decisions

## ADR-001: Streamlit over React

**Status:** Accepted

**Context:** ~2 hour hackathon; need hosted URL and screenshots fast.

**Decision:** Streamlit + pandas.

**Consequences:** Fast iteration; limited custom UI; acceptable for 5% UX weight if hero is clear.

## ADR-002: Calculations isolated from UI

**Status:** Accepted

**Decision:** `calculations/` has no Streamlit imports; pytest runs headless.

**Consequences:** TECH-2.1 pass; cleaner Technical Execution story.

## ADR-003: Three panels only

**Status:** Accepted

**Decision:** Safe to Spend, Rent Week Radar, Bill vs Pay. No auth, no ML.

**Consequences:** FUNC-0.7 achievable; avoids half-finished widgets.

## ADR-004: Default demo worker W-0001

**Status:** Accepted

**Reason:** Severe rent burden, dramatic red weeks, collision story in April data.

## ADR-005: Pay lag default 2 days

**Status:** Proposed

**Context:** `paid_same_day=0` earnings need landing date for collisions.

**Decision:** Default +2 days unless `pay_method` suggests otherwise (TBD in implementation).
