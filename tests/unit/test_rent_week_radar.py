"""TECH-1.3 — Rent Week Radar color rules."""

from shiftsurvival.calculations.rent_week_radar import compute_rent_weeks
from shiftsurvival.models import WeekStatus


def test_w0001_has_red_weeks(worker_w0001):
    weeks = compute_rent_weeks(worker_w0001)
    statuses = [w.status for w in weeks]
    assert WeekStatus.RED in statuses


def test_rent_weeks_returns_list(worker_w0001):
    weeks = compute_rent_weeks(worker_w0001)
    assert isinstance(weeks, list)
    assert len(weeks) > 0
