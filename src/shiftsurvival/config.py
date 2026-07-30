"""Application configuration and constants."""

from pathlib import Path

# Repository root (three levels up from this file: shiftsurvival -> src -> root)
ROOT_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT_DIR / "data"

# Default demo worker for hackathon pitch
DEFAULT_WORKER_ID = "W-0001"
BACKUP_DEMO_WORKER_ID = "W-0008"

# Demo "today" for hackathon pitch (April rent-week story)
DEMO_AS_OF = "2026-04-28"

# Safe to Spend status thresholds (CAD)
STATUS_OK = 100.0
STATUS_TIGHT = 25.0
STATUS_CRITICAL = 0.0

# Safe to Spend calculation windows
EARNINGS_FORECAST_DAYS = 3
OBLIGATIONS_LOOKAHEAD_DAYS = 7
EARNINGS_ROLLING_DAYS = 14

# Bill vs Pay collision
COLLISION_LOOKAHEAD_DAYS = 14
DEFAULT_PAY_LAG_DAYS = 2

# Rent week radar
RENT_WEEK_MIN_BUFFER_DAYS = 3.0
