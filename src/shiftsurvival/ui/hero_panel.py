"""Safe to Spend hero panel."""

from __future__ import annotations

import streamlit as st

from shiftsurvival.models import SafeToSpendResult, SpendStatus


def _status_color(status: SpendStatus) -> str:
    colors = {
        SpendStatus.OK: "#22c55e",
        SpendStatus.TIGHT: "#eab308",
        SpendStatus.CRITICAL: "#f97316",
        SpendStatus.DANGER: "#ef4444",
    }
    return colors.get(status, "#94a3b8")


def _format_cad(amount: float) -> str:
    if amount < 0:
        return f"−${abs(amount):,.0f}"
    return f"${amount:,.0f}"


def render_hero(result: SafeToSpendResult) -> None:
    """Render hero metric and optional breakdown."""
    color = _status_color(result.status)
    amount_display = _format_cad(result.amount_cad)
    st.markdown(
        f"""
        <div style="text-align:center;padding:1.5rem;border-radius:12px;
        background:#1E2130;border:2px solid {color};">
        <p style="margin:0;opacity:0.8;">SAFE TO SPEND TODAY</p>
        <h1 style="margin:0.25rem 0;color:{color};font-size:3rem;">
        {amount_display}</h1>
        <p style="margin:0;color:{color};font-weight:bold;">{result.status.value}</p>
        <p style="margin:0.5rem 0 0;opacity:0.9;">{result.headline}</p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    with st.expander("Why this number?"):
        for line in result.breakdown:
            sign = "+" if line.amount_cad >= 0 and "Expected" in line.label else ""
            if line.amount_cad < 0 or "bills" in line.label.lower() or "essential" in line.label.lower():
                st.write(f"**{line.label}:** −${abs(line.amount_cad):,.2f}")
            else:
                st.write(f"**{line.label}:** {sign}${line.amount_cad:,.2f}")
            if line.description:
                st.caption(line.description)
