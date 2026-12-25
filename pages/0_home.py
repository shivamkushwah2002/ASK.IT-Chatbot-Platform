"""Owner dashboard overview."""

import streamlit as st

from api_client import (
    ApiError,
    analytics,
    chat_history,
    delete_chatbot,
    list_chatbots,
    list_documents,
)

email = st.session_state.get("user_email", "")
display_name = email.split("@")[0].capitalize() if email else "Workspace"
token = st.session_state.get("api_token")

st.title("Overview")
st.caption(f"{display_name} · chatbot workspace")

try:
    bots = list_chatbots(token)
except ApiError as err:
    st.error(str(err))
    st.stop()

active_bot_id = st.session_state.get("active_bot_id")
active_bot = next((bot for bot in bots if bot["id"] == active_bot_id), bots[0] if bots else None)

doc_count = 0
history_count = 0
resolved_count = 0
if active_bot:
    try:
        doc_count = len(list_documents(token, active_bot["id"]))
        history_count = len(chat_history(token, active_bot["id"]))
        resolved_count = sum(1 for item in analytics(token, active_bot["id"]) if item.get("resolved"))
    except ApiError as err:
        st.error(str(err))

c1, c2, c3, c4 = st.columns(4)
c1.metric("Chatbots", len(bots))
c2.metric("Knowledge sources", doc_count)
c3.metric("Conversations", history_count)
c4.metric("Resolved", resolved_count)

st.divider()
st.subheader("Chatbots")

if not bots:
    st.info("Create your first chatbot to start building a knowledge assistant.")
    if st.button("Create chatbot", type="primary"):
        st.switch_page("pages/4_bot_settings.py")
else:
    for bot in bots:
        with st.container(border=True):
            col_info, col_actions = st.columns([3, 2])
            with col_info:
                st.markdown(f"**{bot['name']}**")
                st.caption(f"{bot.get('domain') or 'customer_support'} · {bot.get('description') or 'No description'}")
            with col_actions:
                b1, b2, b3 = st.columns(3)
                if b1.button("Open", key=f"open_{bot['id']}", use_container_width=True):
                    st.session_state["active_bot_id"] = bot["id"]
                    st.switch_page("pages/1_chat.py")
                if b2.button("Edit", key=f"edit_{bot['id']}", use_container_width=True):
                    st.session_state["active_bot_id"] = bot["id"]
                    st.switch_page("pages/4_bot_settings.py")
                if b3.button("Delete", key=f"delete_{bot['id']}", use_container_width=True):
                    st.session_state[f"confirm_delete_{bot['id']}"] = True

            if st.session_state.get(f"confirm_delete_{bot['id']}"):
                st.warning(f"Delete **{bot['name']}** and its knowledge and conversation data?")
                yes, no = st.columns(2)
                if yes.button("Delete permanently", key=f"confirm_yes_{bot['id']}", type="primary"):
                    try:
                        delete_chatbot(token, bot["id"])
                        st.session_state.pop(f"confirm_delete_{bot['id']}", None)
                        if st.session_state.get("active_bot_id") == bot["id"]:
                            st.session_state["active_bot_id"] = None
                        st.success("Chatbot deleted.")
                        st.rerun()
                    except ApiError as err:
                        st.error(str(err))
                if no.button("Cancel", key=f"confirm_no_{bot['id']}"):
                    st.session_state.pop(f"confirm_delete_{bot['id']}", None)
                    st.rerun()
