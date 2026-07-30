# Folder Structure

See repo root. Summary:

```
CursorCalgary/
├── AGENTS.md, CLAUDE.md, README.md
├── data/                    # 6 CSVs
├── src/shiftsurvival/       # application code
├── tests/                   # pytest + rubric
├── docs/                    # human specs (stable)
├── memory-bank/             # living state (volatile)
├── scripts/                 # setup, test, checkpoint
├── .cursor/rules/           # agent behavior
└── .streamlit/              # UI theme
```

## Layer rules

- `docs/` — change deliberately (spec)
- `memory-bank/` — update every session
- `src/shiftsurvival/calculations/` — no Streamlit imports
- `tests/golden/` — fixed expected outputs

Maintained when structure changes.
