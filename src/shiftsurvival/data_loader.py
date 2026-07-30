"""Load and validate all hackathon CSV datasets."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import pandas as pd

from shiftsurvival.config import DATA_DIR


@dataclass(frozen=True)
class WorkerData:
    """All tables sliced for a single worker."""

    worker_id: str
    worker: pd.Series
    daily_earnings: pd.DataFrame
    transactions: pd.DataFrame
    obligations: pd.DataFrame
    weekly_cashflow: pd.DataFrame
    advances: pd.DataFrame


class DataStore:
    """In-memory store for all CSV data."""

    def __init__(self, data_dir: Path | None = None) -> None:
        base = data_dir if data_dir is not None else DATA_DIR
        self.workers = pd.read_csv(base / "workers.csv")
        self.daily_earnings = pd.read_csv(base / "daily_earnings.csv")
        self.transactions = pd.read_csv(base / "transactions.csv")
        self.obligations = pd.read_csv(base / "recurring_obligations.csv")
        self.weekly_cashflow = pd.read_csv(base / "weekly_cashflow_summary.csv")
        self.advances = pd.read_csv(base / "earned_wage_advances.csv")

        self._parse_dates()

    def _parse_dates(self) -> None:
        """Parse date/time columns for calculations."""
        self.daily_earnings["work_date"] = pd.to_datetime(
            self.daily_earnings["work_date"]
        )
        self.transactions["txn_ts"] = pd.to_datetime(self.transactions["txn_ts"])
        self.weekly_cashflow["week_start"] = pd.to_datetime(
            self.weekly_cashflow["week_start"]
        )
        if "requested_at" in self.advances.columns:
            self.advances["requested_at"] = pd.to_datetime(self.advances["requested_at"])

    def list_worker_ids(self) -> list[str]:
        """Return sorted worker IDs for UI dropdown."""
        return sorted(self.workers["worker_id"].astype(str).tolist())

    def get_worker_data(self, worker_id: str) -> WorkerData:
        """Return all tables filtered for one worker."""
        worker_rows = self.workers[self.workers["worker_id"] == worker_id]
        if worker_rows.empty:
            raise KeyError(f"Unknown worker_id: {worker_id}")

        return WorkerData(
            worker_id=worker_id,
            worker=worker_rows.iloc[0],
            daily_earnings=self.daily_earnings[
                self.daily_earnings["worker_id"] == worker_id
            ].copy(),
            transactions=self.transactions[
                self.transactions["worker_id"] == worker_id
            ].copy(),
            obligations=self.obligations[
                self.obligations["worker_id"] == worker_id
            ].copy(),
            weekly_cashflow=self.weekly_cashflow[
                self.weekly_cashflow["worker_id"] == worker_id
            ].copy(),
            advances=self.advances[self.advances["worker_id"] == worker_id].copy(),
        )


def load_data(data_dir: Path | None = None) -> DataStore:
    """Load all CSV files from data directory."""
    return DataStore(data_dir=data_dir)
