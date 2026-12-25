"""Chat analytics page backed by FastAPI."""

import pandas as pd
import streamlit as st

from api_client import ApiError, analytics, list_chatbots

token = st.session_state.get("api_token")
active_bot_id = st.session_state.get("active_bot_id")

st.title("Analytics")

if not active_bot_id:
    st.info("Create a chatbot and collect widget conversations to view analytics.")
    st.stop()

try:
    bots = list_chatbots(token)
    bot = next((item for item in bots if item["id"] == active_bot_id), None)
    records = analytics(token, active_bot_id)
except ApiError as err:
    st.error(str(err))
    st.stop()

if not bot:
    st.warning("Selected chatbot was not found.")
    st.stop()

st.caption(f"Insights for **{bot['name']}** (`#{bot['id']}`)")

total = len(records)
resolved = sum(1 for record in records if record.get("resolved"))
unresolved = total - resolved
resolved_pct = round((resolved / total) * 100) if total else 0

k1, k2, k3, k4 = st.columns(4)
k1.metric("Total Queries", total)
k2.metric("Resolved", resolved)
k3.metric("Unresolved", unresolved)
k4.metric("Resolution Rate", f"{resolved_pct}%")

status_filter = st.radio("Filter by status", ["All", "Resolved", "Unresolved"], horizontal=True)
search = st.text_input("Search queries or responses")

filtered = []
query = search.strip().lower()
for record in records:
    is_resolved = bool(record.get("resolved"))
    if status_filter == "Resolved" and not is_resolved:
        continue
    if status_filter == "Unresolved" and is_resolved:
        continue
    user_query = record.get("user_query_summary") or ""
    bot_response = record.get("bot_response_summary") or ""
    if query and query not in user_query.lower() and query not in bot_response.lower():
        continue
    filtered.append({
        "ID": record.get("id"),
        "User Query": user_query,
        "Bot Response": bot_response,
        "Status": "Resolved" if is_resolved else "Unresolved",
        "Date": record.get("created_at") or "—",
    })

st.caption(f"Showing **{len(filtered)}** of **{total}** records")
if filtered:
    st.dataframe(pd.DataFrame(filtered), use_container_width=True, hide_index=True)
else:
    st.info("No records match your current filter.")
