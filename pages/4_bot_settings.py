"""Bot Settings page — Create, Edit, and Delete chatbots with domain presets."""

import streamlit as st
from types import SimpleNamespace

from api_client import (
    ApiError,
    create_chatbot,
    delete_chatbot,
    list_chatbots,
    update_chatbot,
)

DOMAIN_PROMPTS = {
    "customer_support": "You are a friendly and professional customer support agent.",
    "education": "You are a patient and encouraging educational assistant.",
    "personal": "You are a helpful personal assistant.",
    "legal": "You provide informational legal assistance only.",
    "healthcare": "You provide informational health assistance only.",
    "hr": "You are a professional HR and recruiting assistant.",
    "custom": "",
}

DOMAIN_LABELS = {
    "customer_support": "🎧 Customer Support",
    "education": "📚 Education",
    "personal": "🤖 Personal Assistant",
    "legal": "⚖️ Legal",
    "healthcare": "🏥 Healthcare",
    "hr": "👥 HR & Recruiting",
    "custom": "✏️ Custom",
}

user_id = st.session_state["user_id"]
active_bot_id = st.session_state.get("active_bot_id")
token = st.session_state.get("api_token")

st.title("Chatbots")

try:
    bots = list_chatbots(token)
except ApiError as err:
    st.error(str(err))
    st.stop()

active_bot = next((b for b in bots if b["id"] == active_bot_id), None)
active_bot = SimpleNamespace(**active_bot) if active_bot else None

tab_labels = ["Edit Active Chatbot", "Create New Chatbot"] if active_bot else ["Create New Chatbot"]
tabs = st.tabs(tab_labels)


def render_bot_form(mode: str, bot=None):
    is_edit = mode == "edit" and bot is not None
    prefix = f"edit_{bot.id}" if is_edit else "create_new"

    default_domain = (bot.domain if is_edit and bot.domain in DOMAIN_PROMPTS else "customer_support")
    default_prompt = (
        bot.system_prompt
        if is_edit and bot.system_prompt is not None
        else DOMAIN_PROMPTS[default_domain]
    )
    default_temp = float(bot.temperature) if is_edit and bot.temperature is not None else 0.3

    domain = st.selectbox(
        "Domain Preset",
        options=list(DOMAIN_PROMPTS.keys()),
        index=list(DOMAIN_PROMPTS.keys()).index(default_domain),
        format_func=lambda k: DOMAIN_LABELS[k],
        key=f"{prefix}_domain",
    )

    if st.button("Apply Preset Prompt", key=f"{prefix}_apply_preset"):
        st.session_state[f"{prefix}_prompt"] = DOMAIN_PROMPTS[domain]
        st.rerun()

    if f"{prefix}_prompt" not in st.session_state:
        st.session_state[f"{prefix}_prompt"] = default_prompt

    with st.form(f"{prefix}_form"):
        name = st.text_input(
            "Chatbot Name",
            value=bot.name if is_edit else "",
            placeholder="e.g. Finance Assistant",
        )
        description = st.text_area(
            "Description (Optional)",
            value=(bot.description or "") if is_edit else "",
            placeholder="What is this bot an expert in?",
            height=80,
        )
        system_prompt = st.text_area(
            "System Prompt",
            value=st.session_state[f"{prefix}_prompt"],
            height=150,
            max_chars=1500,
            help="Defines your chatbot's tone, role, and behavior.",
        )
        temperature = st.slider(
            "Response Style (Temperature)",
            min_value=0.0,
            max_value=1.0,
            value=default_temp,
            step=0.1,
            help="0.0 = deterministic & factual, 1.0 = creative & varied",
        )

        submit_label = "Save Changes" if is_edit else "Create Chatbot"
        if st.form_submit_button(submit_label, type="primary"):
            st.session_state[f"{prefix}_prompt"] = system_prompt
            try:
                payload = {
                    "name": name,
                    "description": description,
                    "domain": domain,
                    "system_prompt": system_prompt,
                    "temperature": temperature,
                }
                if is_edit:
                    updated = update_chatbot(token, bot.id, payload)
                    st.session_state["active_bot_id"] = updated["id"]
                    st.success(f"Updated **{updated['name']}**!")
                else:
                    created = create_chatbot(token, payload)
                    st.session_state["active_bot_id"] = created["id"]
                    st.session_state.pop(f"{prefix}_prompt", None)
                    st.success(f"Created **{created['name']}** (`#{created['id']}`)!")
                st.rerun()
            except ApiError as err:
                st.error(str(err))

    if is_edit:
        st.divider()
        with st.expander("Delete chatbot"):
            st.warning(
                "This permanently removes the chatbot, its knowledge sources, and conversation data."
            )
            if st.button("Delete Chatbot Permanently", type="secondary", key=f"danger_del_{bot.id}"):
                try:
                    delete_chatbot(token, bot.id)
                    st.session_state["active_bot_id"] = None
                    st.success("Chatbot deleted.")
                    st.rerun()
                except ApiError as err:
                    st.error(str(err))


if active_bot:
    with tabs[0]:
        render_bot_form("edit", active_bot)
    with tabs[1]:
        render_bot_form("create")
else:
    with tabs[0]:
        render_bot_form("create")
