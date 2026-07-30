#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

python3 -m venv .venv 2>/dev/null || true
source .venv/bin/activate
pip install -q -r requirements.txt
echo "Setup complete. Run: source .venv/bin/activate && streamlit run src/shiftsurvival/app.py"
