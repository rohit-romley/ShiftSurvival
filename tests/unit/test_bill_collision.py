"""TECH-1.4, TECH-1.5 — Bill vs Pay collision tests."""

import pytest

from shiftsurvival.calculations.bill_pay_collision import compute_collisions


def test_w0001_rent_collision(worker_w0001):
    collisions = compute_collisions(worker_w0001)
    assert len(collisions) >= 1


def test_collisions_returns_list(worker_w0001):
    collisions = compute_collisions(worker_w0001)
    assert isinstance(collisions, list)
