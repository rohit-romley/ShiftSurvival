"""Shared pytest fixtures."""

from pathlib import Path

import pytest

from shiftsurvival.config import DEFAULT_WORKER_ID
from shiftsurvival.data_loader import DataStore, load_data

DATA_DIR = Path(__file__).resolve().parents[1] / "data"


@pytest.fixture(scope="session")
def data_store() -> DataStore:
  return load_data(DATA_DIR)


@pytest.fixture
def worker_w0001(data_store: DataStore):
  return data_store.get_worker_data(DEFAULT_WORKER_ID)
