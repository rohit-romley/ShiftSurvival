"""TECH-1.1, TECH-1.2, TECH-0.3 — Safe to Spend tests."""

from datetime import date

import pytest

from shiftsurvival.calculations.safe_to_spend import compute_safe_to_spend
from shiftsurvival.models import SpendStatus


def test_w0001_golden_safe_to_spend(worker_w0001):
    result = compute_safe_to_spend(worker_w0001, as_of=date(2026, 4, 28))
    assert result.amount_cad == pytest.approx(-2094.48, rel=0.05)
    assert result.status == SpendStatus.DANGER


def test_safe_to_spend_returns_result(worker_w0001):
    result = compute_safe_to_spend(worker_w0001)
    assert result.breakdown
    assert len(result.breakdown) >= 4
