"""TECH-0.1 — worker switch integration."""

from shiftsurvival.calculations.bill_pay_collision import compute_collisions
from shiftsurvival.calculations.rent_week_radar import compute_rent_weeks
from shiftsurvival.calculations.safe_to_spend import compute_safe_to_spend


def test_all_workers_pipeline(data_store):
    for worker_id in data_store.list_worker_ids()[:10]:
        data = data_store.get_worker_data(worker_id)
        safe = compute_safe_to_spend(data)
        weeks = compute_rent_weeks(data)
        collisions = compute_collisions(data)
        assert safe is not None
        assert isinstance(weeks, list)
        assert isinstance(collisions, list)
