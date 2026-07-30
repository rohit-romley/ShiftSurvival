"""ShiftSurvival Streamlit application entrypoint."""

from __future__ import annotations

import sys
from datetime import date
from pathlib import Path

# Ensure src/ is on path for Streamlit Cloud and local runs
_SRC_ROOT = Path(__file__).resolve().parents[1]
if str(_SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(_SRC_ROOT))

import streamlit as st

from shiftsurvival.calculations.bill_pay_collision import compute_collisions
from shiftsurvival.calculations.rent_week_radar import compute_rent_weeks
from shiftsurvival.calculations.safe_to_spend import compute_safe_to_spend
from shiftsurvival.config import DEFAULT_WORKER_ID, DEMO_AS_OF
from shiftsurvival.data_loader import load_data
from shiftsurvival.ui.collision_panel import render_collisions
from shiftsurvival.ui.hero_panel import render_hero
from shiftsurvival.ui.radar_panel import render_radar

st.set_page_config(
    page_title="ShiftSurvival",
    page_icon="🛡️",
    layout="wide",
)

st.title("🛡️ ShiftSurvival")
st.caption("Know if you'll survive until rent — before you're broke.")


@st.cache_data
def get_data_store():
    return load_data()


store = get_data_store()
worker_ids = store.list_worker_ids()

default_index = (
    worker_ids.index(DEFAULT_WORKER_ID)
    if DEFAULT_WORKER_ID in worker_ids
    else 0
)

with st.sidebar:
    st.header("Settings")
    selected_worker = st.selectbox(
        "Worker",
        worker_ids,
        index=default_index,
        format_func=lambda w: w,
    )
    use_demo_date = st.toggle("Demo date (Apr 2026 pitch)", value=True)
    if use_demo_date:
        as_of = date.fromisoformat(DEMO_AS_OF)
        st.caption(f"Viewing as **{as_of:%b %d, %Y}**")
    else:
        as_of = date.today()
        st.caption(f"Viewing as **today** ({as_of:%b %d, %Y})")

worker_data = store.get_worker_data(selected_worker)
worker = worker_data.worker

st.markdown(
    f"**{worker.get('occupation', 'Worker')}** · "
    f"{worker.get('city', '')}, {worker.get('province', '')} · "
    f"rent burden: **{worker.get('rent_burden_band', 'n/a')}** · "
    f"pay: **{worker.get('pay_type', 'n/a')}**"
)

safe = compute_safe_to_spend(worker_data, as_of=as_of)
weeks = compute_rent_weeks(worker_data, as_of=as_of)
collisions = compute_collisions(worker_data, as_of=as_of)

render_hero(safe)
st.divider()
col1, col2 = st.columns(2)
with col1:
    render_radar(weeks)
with col2:
    render_collisions(collisions)
