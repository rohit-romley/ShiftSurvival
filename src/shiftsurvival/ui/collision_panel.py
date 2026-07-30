"""Bill vs Pay timing panel."""

from __future__ import annotations

import streamlit as st

from shiftsurvival.models import BillPayCollision


def render_collisions(collisions: list[BillPayCollision]) -> None:
    """Render bill/pay collision timeline or empty state."""
    st.subheader("Bill vs Pay Timing")

    if not collisions:
        st.success("No bill/pay collisions in the next 14 days — you're aligned.")
        return

    for c in collisions:
        st.warning(
            f"**{c.obligation_name}** (${c.amount_cad:,.0f}) due **{c.due_date:%b %d}** "
            f"but pay expected **{c.expected_pay_date:%b %d}** — **{c.gap_days}-day gap**"
        )
