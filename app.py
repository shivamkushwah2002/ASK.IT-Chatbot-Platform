"""Ask.it — Streamlit Dashboard Entry Point."""

import streamlit as st

from ui_utils import (
    inject_custom_css,
    render_sidebar_bot_picker,
)
from api_client import ApiError, current_user, login, signup

st.set_page_config(
    page_title="Ask.it — AI Chatbot SaaS",
    page_icon="🤖",
    layout="wide",
    initial_sidebar_state="expanded",
)

inject_custom_css()


def render_auth_screen():
    st.markdown("<div style='height: 2.5rem;'></div>", unsafe_allow_html=True)
    col_left, col_auth = st.columns([1.15, 0.85], gap="large")

    with col_left:
        st.markdown(
            """
            <div style="max-width: 620px; padding-top: 3.5rem;">
              <div style="color:#ff9466; font-weight:700; letter-spacing:.12em; font-size:.78rem;">ASK.IT WORKSPACE</div>
              <h1 style="font-size:3rem; line-height:1.05; margin:.7rem 0 1rem;">Create support assistants grounded in your content.</h1>
              <p style="color:#94a3b8; font-size:1.05rem; max-width:540px; line-height:1.55;">
                Manage knowledge sources, test responses, deploy a website widget, and monitor conversations from one workspace.
              </p>
            </div>
            """,
            unsafe_allow_html=True,
        )

    with col_auth:
        with st.container(border=True):
            st.markdown("### Welcome back")
            st.caption("Sign in or create an Ask.it workspace.")
            tab_login, tab_signup = st.tabs(["Log In", "Sign Up"])

            with tab_login:
                with st.form("login_form"):
                    email = st.text_input("Email", placeholder="you@example.com")
                    password = st.text_input("Password", type="password", placeholder="Enter password")
                    submitted = st.form_submit_button("Log In", type="primary", use_container_width=True)
                    if submitted:
                        try:
                            result = login(email, password)
                            token = result["access_token"]
                            user = current_user(token)
                            st.session_state["api_token"] = token
                            st.session_state["user_id"] = user["id"]
                            st.session_state["user_email"] = user["email"]
                            st.rerun()
                        except (ApiError, KeyError) as err:
                            st.error(str(err))

            with tab_signup:
                with st.form("signup_form"):
                    new_email = st.text_input("Email", placeholder="you@example.com", key="signup_email")
                    new_password = st.text_input(
                        "Password", type="password", placeholder="At least 6 characters", key="signup_pw"
                    )
                    confirm_pw = st.text_input(
                        "Confirm Password", type="password", placeholder="Re-enter password", key="signup_pw2"
                    )
                    submitted = st.form_submit_button(
                        "Create Account", type="primary", use_container_width=True
                    )
                    if submitted:
                        if new_password != confirm_pw:
                            st.error("Passwords do not match.")
                        else:
                            try:
                                result = signup(new_email, new_password)
                                token = result["access_token"]
                                user = current_user(token)
                                st.session_state["api_token"] = token
                                st.session_state["user_id"] = user["id"]
                                st.session_state["user_email"] = user["email"]
                                st.rerun()
                            except (ApiError, KeyError) as err:
                                st.error(str(err))


if not st.session_state.get("user_id"):
    render_auth_screen()
    st.stop()

# Sidebar account & chatbot controls
with st.sidebar:
    st.markdown(
        """
        <div class="sidebar-brand">
          <div class="sidebar-logo-icon">🤖</div>
          <div class="sidebar-brand-text">Ask.it</div>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.markdown(
        f"<div class='sidebar-user-chip'>👤 {st.session_state.get('user_email', '')}</div>",
        unsafe_allow_html=True,
    )
    render_sidebar_bot_picker()
    st.divider()
    if st.button("Log Out", use_container_width=True):
        for key in list(st.session_state.keys()):
            del st.session_state[key]
        st.rerun()

# Multi-page navigation
pages = [
    st.Page("pages/0_home.py", title="Overview", icon="🏠", default=True),
    st.Page("pages/4_bot_settings.py", title="Chatbots", icon="🤖"),
    st.Page("pages/2_knowledge_base.py", title="Knowledge", icon="📄"),
    st.Page("pages/1_chat.py", title="Test Chat", icon="💬"),
    st.Page("pages/5_embed.py", title="Deploy", icon="🧩"),
    st.Page("pages/3_analytics.py", title="Analytics", icon="📊"),
]

nav = st.navigation(pages)
nav.run()
