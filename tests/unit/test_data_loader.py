"""TECH-1.7, TECH-1.8 — data loader tests."""

from pathlib import Path

import pytest

from shiftsurvival.data_loader import load_data

DATA_DIR = Path(__file__).resolve().parents[2] / "data"

CSV_NAMES = [
    "workers.csv",
    "daily_earnings.csv",
    "transactions.csv",
    "recurring_obligations.csv",
    "weekly_cashflow_summary.csv",
    "earned_wage_advances.csv",
]


def test_all_csv_files_exist():
    for name in CSV_NAMES:
        assert (DATA_DIR / name).exists(), f"Missing {name}"


def test_load_data_returns_all_tables(data_store):
    assert not data_store.workers.empty
    assert not data_store.daily_earnings.empty
    assert not data_store.transactions.empty
    assert not data_store.obligations.empty
    assert not data_store.weekly_cashflow.empty
    assert not data_store.advances.empty


def test_list_worker_ids_sorted(data_store):
    ids = data_store.list_worker_ids()
    assert ids == sorted(ids)
    assert "W-0001" in ids


def test_unknown_worker_raises(data_store):
    with pytest.raises(KeyError, match="Unknown worker_id"):
        data_store.get_worker_data("W-INVALID")
