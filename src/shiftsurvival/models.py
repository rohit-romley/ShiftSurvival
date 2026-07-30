"""Typed result objects for calculation modules."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from enum import Enum


class SpendStatus(str, Enum):
    """Traffic-light status for Safe to Spend."""

    OK = "OK"
    TIGHT = "TIGHT"
    CRITICAL = "CRITICAL"
    DANGER = "DANGER"


class WeekStatus(str, Enum):
    """Rent week radar color."""

    GREEN = "GREEN"
    YELLOW = "YELLOW"
    RED = "RED"


@dataclass
class BreakdownLine:
    """Single line item in Safe to Spend breakdown."""

    label: str
    amount_cad: float
    description: str = ""


@dataclass
class SafeToSpendResult:
    """Hero metric and supporting breakdown."""

    amount_cad: float
    status: SpendStatus
    headline: str
    breakdown: list[BreakdownLine] = field(default_factory=list)
    as_of: date | None = None


@dataclass
class RentWeek:
    """One week in the radar."""

    week_start: date
    net_cashflow_cad: float
    buffer_days: float | None
    status: WeekStatus
    negative_balance: bool


@dataclass
class BillPayCollision:
    """Bill due before expected pay lands."""

    obligation_name: str
    due_date: date
    expected_pay_date: date
    gap_days: int
    amount_cad: float
