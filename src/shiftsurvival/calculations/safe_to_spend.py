"""Safe to Spend Today calculation.

See docs/product/product-spec.md for formula.
"""

from __future__ import annotations

import calendar
from datetime import date, datetime, timedelta

import pandas as pd

from shiftsurvival.config import (
    EARNINGS_FORECAST_DAYS,
    EARNINGS_ROLLING_DAYS,
    OBLIGATIONS_LOOKAHEAD_DAYS,
    STATUS_CRITICAL,
    STATUS_OK,
    STATUS_TIGHT,
)
from shiftsurvival.data_loader import WorkerData
from shiftsurvival.models import BreakdownLine, SafeToSpendResult, SpendStatus

ESSENTIAL_BURN_LOOKBACK_DAYS = 30


def _status_for_amount(amount: float) -> SpendStatus:
    if amount >= STATUS_OK:
        return SpendStatus.OK
    if amount >= STATUS_TIGHT:
        return SpendStatus.TIGHT
    if amount >= STATUS_CRITICAL:
        return SpendStatus.CRITICAL
    return SpendStatus.DANGER


def _to_date(value: object) -> date:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    if hasattr(value, "date"):
        return value.date()
    return pd.to_datetime(value).date()


def _current_balance(transactions: pd.DataFrame, as_of: date) -> float:
    if transactions.empty:
        return 0.0

    txns = transactions.copy()
    txns["txn_date"] = txns["txn_ts"].apply(_to_date)
    eligible = txns[txns["txn_date"] <= as_of]
    if eligible.empty:
        return 0.0

    latest = eligible.sort_values("txn_ts").iloc[-1]
    return float(latest["running_balance_cad"])


def _expected_earnings(daily_earnings: pd.DataFrame, as_of: date) -> float:
    if daily_earnings.empty:
        return 0.0

    window_start = as_of - timedelta(days=EARNINGS_ROLLING_DAYS - 1)
    earnings = daily_earnings.copy()
    earnings["work_day"] = earnings["work_date"].apply(_to_date)
    in_window = earnings[
        (earnings["work_day"] >= window_start) & (earnings["work_day"] <= as_of)
    ]
    rolling_avg = float(in_window["net_pay_cad"].sum()) / EARNINGS_ROLLING_DAYS
    return rolling_avg * EARNINGS_FORECAST_DAYS


def _obligation_due_date(as_of: date, due_day_of_month: int) -> date:
    day = int(due_day_of_month)
    year = as_of.year
    month = as_of.month

    for _ in range(2):
        last_day = calendar.monthrange(year, month)[1]
        due = date(year, month, min(day, last_day))
        if due >= as_of:
            return due
        month += 1
        if month > 12:
            month = 1
            year += 1

    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(day, last_day))


def _obligations_due(
    obligations: pd.DataFrame,
    as_of: date,
    lookahead_days: int,
) -> tuple[float, list[tuple[str, str, date, float]]]:
    """Return total due and details for obligations within the lookahead window."""
    if obligations.empty:
        return 0.0, []

    horizon = as_of + timedelta(days=lookahead_days)
    total = 0.0
    details: list[tuple[str, str, date, float]] = []

    for _, row in obligations.iterrows():
        due_date = _obligation_due_date(as_of, int(row["due_day_of_month"]))
        if due_date > horizon:
            continue
        amount = float(row["amount_cad"])
        total += amount
        details.append((str(row["name"]), str(row["category"]), due_date, amount))

    return total, details


def _essential_daily_burn(transactions: pd.DataFrame, as_of: date) -> float:
    if transactions.empty:
        return 0.0

    window_start = as_of - timedelta(days=ESSENTIAL_BURN_LOOKBACK_DAYS)
    txns = transactions.copy()
    txns["txn_date"] = txns["txn_ts"].apply(_to_date)
    essential_debits = txns[
        (txns["txn_date"] > window_start)
        & (txns["txn_date"] <= as_of)
        & (txns["direction"] == "debit")
        & (txns["is_essential"] == 1)
    ]
    if essential_debits.empty:
        return 0.0

    return float(essential_debits["amount_cad"].sum()) / ESSENTIAL_BURN_LOOKBACK_DAYS


def _headline(
    obligation_details: list[tuple[str, str, date, float]],
    as_of: date,
) -> str:
    housing: list[tuple[str, date]] = []
    for name, category, due_date, _amount in obligation_details:
        if category.lower() == "housing":
            housing.append((name, due_date))

    if not housing:
        return "Watch essentials and upcoming bills."

    housing.sort(key=lambda item: item[1])
    rent_name, rent_due = housing[0]
    days_until = (rent_due - as_of).days
    if days_until <= 0:
        return f"{rent_name} due — spend carefully"
    if days_until == 1:
        return f"{rent_name} tomorrow — spend carefully"
    return f"{rent_name} in {days_until} days — spend carefully"


def compute_safe_to_spend(
    data: WorkerData,
    as_of: date | None = None,
) -> SafeToSpendResult:
    """Compute safe to spend and breakdown."""
    today = as_of if as_of is not None else date.today()

    balance = _current_balance(data.transactions, today)
    expected_earnings = _expected_earnings(data.daily_earnings, today)
    obligations_total, obligation_details = _obligations_due(
        data.obligations,
        today,
        OBLIGATIONS_LOOKAHEAD_DAYS,
    )
    daily_burn = _essential_daily_burn(data.transactions, today)
    essentials_reserve = daily_burn * OBLIGATIONS_LOOKAHEAD_DAYS

    amount = balance + expected_earnings - obligations_total - essentials_reserve
    status = _status_for_amount(amount)
    headline = _headline(obligation_details, today)

    breakdown = [
        BreakdownLine("Balance now", balance),
        BreakdownLine(
            f"Expected earnings ({EARNINGS_FORECAST_DAYS} days)",
            expected_earnings,
        ),
        BreakdownLine(
            f"Upcoming bills ({OBLIGATIONS_LOOKAHEAD_DAYS} days)",
            -obligations_total,
        ),
        BreakdownLine("Daily essentials reserve", -essentials_reserve),
    ]

    return SafeToSpendResult(
        amount_cad=amount,
        status=status,
        headline=headline,
        breakdown=breakdown,
        as_of=today,
    )
