#!/usr/bin/env bash
# Regenerate CLAUDE.md SYNC block from memory-bank (best-effort).
set -euo pipefail
cd "$(dirname "$0")/.."

ACTIVE="memory-bank/activeContext.md"
PROGRESS="memory-bank/progress.md"
CLAUDE="CLAUDE.md"

# Prefer an unchecked focus item; else use first next-action line; else fixed phase string.
phase=$(
  awk '/^## Current focus/{f=1;next} f && /^- \[ \]/{sub(/^- \[ \] /,""); print; exit}' "$ACTIVE"
)
if [[ -z "${phase}" ]]; then
  phase=$(
    awk '/^## Next actions/{f=1;next} f && /^[0-9]+\./{sub(/^[0-9]+\. /,""); print; exit}' "$ACTIVE"
  )
fi
phase=${phase:-"Next.js rewrite complete — deploy + screenshots"}

blockers=$(
  awk '/^## Blockers/{f=1;next} f && /^- /{sub(/^- /,""); print; exit} f && /^## /{exit}' "$ACTIVE"
)
blockers=${blockers:-none}

updated=$(
  awk '/^## Last updated/{f=1;next} f && /^- /{sub(/^- /,""); print; exit}' "$ACTIVE"
)
updated=${updated:-unknown}

pending_build=$(grep -c "\[ \]" "$PROGRESS" || true)
done_build=$(grep -c "\[x\]" "$PROGRESS" || true)

python3 << PYEOF
from pathlib import Path
import re

claude = Path("$CLAUDE").read_text()
sync = f'''<!-- SYNC:START -->
## Current snapshot (auto-generated)

- **Phase:** $phase
- **Progress:** {int("$done_build")} done / {int("$pending_build")} open items (see progress.md)
- **Default worker:** W-0001
- **Panels:** Action strip / Safe to Spend / Rent Week Radar / Bill vs Pay
- **Blockers:** $blockers
- **Last memory-bank update:** $updated
<!-- SYNC:END -->'''

updated_claude = re.sub(
    r"<!-- SYNC:START -->.*?<!-- SYNC:END -->",
    sync,
    claude,
    flags=re.DOTALL,
)
Path("$CLAUDE").write_text(updated_claude)
print("Updated CLAUDE.md SYNC block")
PYEOF
