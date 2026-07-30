"""Bill vs Pay timing collision detection.

See docs/product/product-spec.md for collision logic.
"""

from __future__ import annotations

import calendar
from datetime import date, datetime, timedelta

import pandas as pd

from shiftsurvival.config import COLLISION_LOOKAHEAD_DAYS, DEFAULT_PAY_LAG_DAYS
from shiftsurvival.data_loader import WorkerData
from shiftsurvival.models import BillPayCollision


def _to_date(value: object) -> date:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    if hasattr(value, "date"):
        return value.date()
    return pd.to_datetime(value).date()


def _obligation_due_date(as_of: date, due_day_of_month: int) -> date:
    """Next due date on or after as_of for a monthly obligation."""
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


def _expected_pay_date(work_date: date, paid_same_day: int) -> date:
    if int(paid_same_day) == 1:
        return work_date
    return work_date + timedelta(days=DEFAULT_PAY_LAG_DAYS)


def _latest_earning_in_window(
    earnings: pd.DataFrame,
    window_start: date,
    due_date: date,
) -> pd.Series | None:
    """Latest shift between window_start and due_date with positive net pay."""
    if earnings.empty:
        return None

    eligible = earnings.copy()
    eligible["work_day"] = eligible["work_date"].apply(_to_date)
    in_window = eligible[
        (eligible["work_day"] >= window_start)
        & (eligible["work_day"] <= due_date)
        & (eligible["net_pay_cad"] > 0)
    ].sort_values("work_date")
    if in_window.empty:
        return None

    return in_window.iloc[-1]


def compute_collisions(
    data: WorkerData,
    as_of: date | None = None,
) -> list[BillPayCollision]:
    """Return bill-due-before-pay collisions within the lookahead window."""
    today = as_of if as_of is not None else date.today()
    horizon = today + timedelta(days=COLLISION_LOOKAHEAD_DAYS)
    collisions: list[BillPayCollision] = []

    if data.obligations.empty:
        return collisions

    earnings = data.daily_earnings

    for _, obligation in data.obligations.iterrows():
        due_date = _obligation_due_date(today, int(obligation["due_day_of_month"]))
        if due_date > horizon:
            continue

        amount_cad = float(obligation["amount_cad"])
        earning = _latest_earning_in_window(earnings, today, due_date)
        if earning is None:
            expected_pay_date = due_date + timedelta(days=DEFAULT_PAY_LAG_DAYS)
            collisions.append(
                BillPayCollision(
                    obligation_name=str(obligation["name"]),
                    due_date=due_date,
                    expected_pay_date=expected_pay_date,
                    gap_days=(expected_pay_date - due_date).days,
                    amount_cad=amount_cad,
                )
            )
            continue

        work_date = _to_date(earning["work_date"])
        expected_pay_date = _expected_pay_date(work_date, int(earning["paid_same_day"]))
        if expected_pay_date <= due_date:
            continue

        collisions.append(
            BillPayCollision(
                obligation_name=str(obligation["name"]),
                due_date=due_date,
                expected_pay_date=expected_pay_date,
                gap_days=(expected_pay_date - due_date).days,
                amount_cad=amount_cad,
            )
        )

    collisions.sort(key=lambda item: item.due_date)
    return collisions
