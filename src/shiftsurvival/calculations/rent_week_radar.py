"""Rent Week Radar calculation.

See docs/product/product-spec.md for color rules.
"""

from __future__ import annotations

from datetime import date, datetime

import pandas as pd

from shiftsurvival.config import RENT_WEEK_MIN_BUFFER_DAYS
from shiftsurvival.data_loader import WorkerData
from shiftsurvival.models import RentWeek, WeekStatus


def _classify_week(
    net_cashflow_cad: float,
    buffer_days: float | None,
    negative_balance: bool,
) -> WeekStatus:
    if net_cashflow_cad < 0 or negative_balance:
        return WeekStatus.RED
    if net_cashflow_cad > 0:
        if buffer_days is None or buffer_days < RENT_WEEK_MIN_BUFFER_DAYS:
            return WeekStatus.YELLOW
        return WeekStatus.GREEN
    return WeekStatus.YELLOW


def compute_rent_weeks(
    data: WorkerData,
    limit: int = 6,
    as_of: date | None = None,
) -> list[RentWeek]:
    """Return recent weeks with survival status, anchored at as_of when provided."""
    weekly = data.weekly_cashflow.sort_values("week_start")
    if weekly.empty:
        return []

    if as_of is not None:
        weekly = weekly[weekly["week_start"] <= pd.Timestamp(as_of) + pd.Timedelta(days=7)]

    recent = weekly.tail(limit)
    weeks: list[RentWeek] = []

    for _, row in recent.iterrows():
        net_cashflow_cad = float(row["net_cashflow_cad"])
        raw_buffer = row["buffer_days_estimate"]
        if pd.isna(raw_buffer):
            buffer_days = None
        else:
            buffer_days = float(raw_buffer)

        negative_balance = int(row["negative_balance_flag"]) == 1
        status = _classify_week(net_cashflow_cad, buffer_days, negative_balance)

        week_start = row["week_start"]
        if hasattr(week_start, "date"):
            week_start = week_start.date()

        weeks.append(
            RentWeek(
                week_start=week_start,
                net_cashflow_cad=net_cashflow_cad,
                buffer_days=buffer_days,
                status=status,
                negative_balance=negative_balance,
            )
        )

    return weeks
