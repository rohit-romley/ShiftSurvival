# User Journeys

## Primary journey (FUNC-0 — must work 100%)

```
LAND → PICK WORKER → SEE HERO → EXPAND WHY → SEE RADAR → SEE COLLISION
```

| Step | Action | Success |
|------|--------|---------|
| 1 | Open app / hosted URL | Loads < 3s, default W-0001 |
| 2 | View hero | Safe to Spend $ + status visible |
| 3 | Expand "Why?" | ≥4 line items, math closes |
| 4 | View Rent Week Radar | ≥4 weeks, colors + net |
| 5 | View Bill vs Pay | Collisions or positive empty state |
| 6 | Switch to W-0008 | All panels update, no crash |

## Demo journey (90s)

See [demo-script.md](demo-script.md).

## Judge interrupt recovery

| Question | Action |
|----------|--------|
| "Where does $47 come from?" | Expand Why breakdown |
| "Is this hardcoded?" | Switch worker, numbers change |
| "Why not Excel?" | Point to collision + rent weeks |
