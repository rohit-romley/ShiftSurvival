import path from "node:path";

export const ROOT_DIR = process.cwd();
export const DATA_DIR = path.join(ROOT_DIR, "data");

export const DEFAULT_WORKER_ID = "W-0001";
export const BACKUP_DEMO_WORKER_ID = "W-0008";
export const DEMO_AS_OF = "2026-04-28";

export const STATUS_OK = 100;
export const STATUS_TIGHT = 25;
export const STATUS_CRITICAL = 0;

export const EARNINGS_FORECAST_DAYS = 3;
export const OBLIGATIONS_LOOKAHEAD_DAYS = 7;
export const EARNINGS_ROLLING_DAYS = 14;
export const ESSENTIAL_BURN_LOOKBACK_DAYS = 30;

export const COLLISION_LOOKAHEAD_DAYS = 14;
export const DEFAULT_PAY_LAG_DAYS = 2;

export const RENT_WEEK_MIN_BUFFER_DAYS = 3;
