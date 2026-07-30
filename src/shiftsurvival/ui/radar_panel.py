"""Rent Week Radar panel."""

from __future__ import annotations

import streamlit as st

from shiftsurvival.models import RentWeek, WeekStatus


def _week_emoji(status: WeekStatus) -> str:
    return {"GREEN": "🟢", "YELLOW": "🟡", "RED": "🔴"}.get(status.value, "⚪")


def render_radar(weeks: list[RentWeek]) -> None:
    """Render weekly survival radar."""
    st.subheader("Rent Week Radar")

    if not weeks:
        st.info("No weekly cashflow data for this worker yet.")
        return

    cols = st.columns(min(len(weeks), 6))
    for col, week in zip(cols, weeks):
        with col:
            st.markdown(f"### {_week_emoji(week.status)}")
            st.caption(week.week_start.strftime("%b %d"))
            st.write(f"**${week.net_cashflow_cad:,.0f}**")
            if week.buffer_days is not None:
                st.caption(f"{week.buffer_days:.1f}d buffer")
