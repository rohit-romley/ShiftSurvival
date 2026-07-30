#!/usr/bin/env bash
# Pre-submit checkpoint: run tests and remind about Tier 0 gate.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "=== ShiftSurvival Checkpoint ==="
./scripts/run_tests.sh

echo ""
echo "Review Tier 0 gate: tests/rubric/tier0_gate.md"
echo "Update memory-bank/activeContext.md and CLAUDE.md SYNC block"
echo "Run: ./scripts/sync_claude_summary.sh (optional)"
