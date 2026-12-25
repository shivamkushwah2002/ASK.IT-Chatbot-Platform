"""Shared UI styling and Streamlit/API helpers for Ask.it pages."""

import streamlit as st

from api_client import ApiError, list_chatbots

GLOBAL_CSS = """
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  html, body, [class*="css"] {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  }

  /* Subtle ambient glow at top of main canvas */
  .stApp {
    background:
      radial-gradient(ellipse 80% 45% at 50% -10%, rgba(255, 79, 0, 0.14), transparent 65%),
      #0b0d14;
  }

  .block-container {
    padding-top: 2rem;
    padding-bottom: 3rem;
    max-width: 1180px;
  }

  /* Sidebar polish */
  section[data-testid="stSidebar"] {
    background: #10131d;
    border-right: 1px solid rgba(255, 255, 255, 0.06);
  }
  .sidebar-brand {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.25rem 0 0.75rem 0;
  }
  .sidebar-logo-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: linear-gradient(135deg, #ff4f00, #ff8533);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.05rem;
    box-shadow: 0 6px 18px rgba(255, 79, 0, 0.35);
  }
  .sidebar-brand-text {
    font-size: 1.15rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #f8fafc;
  }
  .sidebar-user-chip {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    padding: 0.55rem 0.75rem;
    font-size: 0.82rem;
    color: #cbd5e1;
    margin-bottom: 0.85rem;
    word-break: break-all;
  }

  /* Hero & Page Headers */
  .askit-hero {
    padding: 2rem 2.25rem;
    border-radius: 18px;
    background:
      linear-gradient(135deg, rgba(255, 79, 0, 0.2) 0%, rgba(255, 133, 51, 0.06) 45%, rgba(18, 22, 34, 0.96) 100%);
    border: 1px solid rgba(255, 79, 0, 0.28);
    box-shadow: 0 18px 45px rgba(0, 0, 0, 0.32);
    margin-bottom: 1.5rem;
  }
  .askit-hero h1 {
    margin: 0.45rem 0 0.4rem 0;
    font-size: 2.05rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #f8fafc;
    line-height: 1.2;
  }
  .askit-hero p {
    margin: 0;
    color: #cbd5e1;
    font-size: 0.98rem;
    line-height: 1.5;
  }
  .askit-page-head {
    margin-bottom: 1.25rem;
    padding-bottom: 0.85rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  }
  .askit-page-head h1 {
    margin: 0.35rem 0 0.25rem 0;
    font-size: 1.7rem;
    font-weight: 800;
    letter-spacing: -0.025em;
    color: #f8fafc;
  }
  .askit-page-head p {
    margin: 0;
    color: #94a3b8;
    font-size: 0.93rem;
  }
  .askit-badge {
    display: inline-block;
    padding: 0.22rem 0.7rem;
    border-radius: 999px;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    background: rgba(255, 79, 0, 0.16);
    color: #ff9466;
    border: 1px solid rgba(255, 79, 0, 0.38);
  }
  .askit-pill-ok {
    display: inline-block;
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
    font-size: 0.72rem;
    font-weight: 600;
    background: rgba(16, 185, 129, 0.14);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.32);
  }
  .askit-pill-muted {
    display: inline-block;
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
    font-size: 0.72rem;
    font-weight: 600;
    background: rgba(148, 163, 184, 0.12);
    color: #94a3b8;
    border: 1px solid rgba(148, 163, 184, 0.22);
  }

  /* KPI Metric cards */
  div[data-testid="stMetric"] {
    background: linear-gradient(180deg, rgba(26, 30, 44, 0.92), rgba(18, 21, 32, 0.92));
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 1rem 1.15rem;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    transition: border-color 0.2s ease, transform 0.2s ease;
  }
  div[data-testid="stMetric"]:hover {
    border-color: rgba(255, 79, 0, 0.45);
    transform: translateY(-2px);
  }
  div[data-testid="stMetric"] label {
    color: #94a3b8 !important;
    font-size: 0.78rem !important;
    font-weight: 600 !important;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  div[data-testid="stMetricValue"] {
    color: #f8fafc !important;
    font-weight: 800 !important;
    font-size: 1.75rem !important;
  }

  /* Bordered containers (cards) */
  div[data-testid="stVerticalBlockBorderWrapper"] > div {
    background: rgba(19, 23, 34, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    border-radius: 14px !important;
    transition: border-color 0.2s ease;
  }
  div[data-testid="stVerticalBlockBorderWrapper"] > div:hover {
    border-color: rgba(255, 79, 0, 0.35) !important;
  }

  /* Buttons */
  .stButton > button {
    border-radius: 10px !important;
    font-weight: 600 !important;
    transition: all 0.18s ease !important;
  }
  .stButton > button[kind="primary"] {
    background: linear-gradient(135deg, #ff4f00, #ff6b2b) !important;
    border: none !important;
    box-shadow: 0 6px 18px rgba(255, 79, 0, 0.28) !important;
  }
  .stButton > button[kind="primary"]:hover {
    box-shadow: 0 8px 24px rgba(255, 79, 0, 0.42) !important;
    transform: translateY(-1px);
  }

  /* Feature cards on auth page */
  .auth-feature {
    display: flex;
    gap: 0.8rem;
    align-items: flex-start;
    padding: 0.85rem 1rem;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.07);
    margin-bottom: 0.7rem;
  }
  .auth-feature-icon {
    font-size: 1.2rem;
    line-height: 1.4;
  }
  .auth-feature-title {
    font-weight: 700;
    font-size: 0.9rem;
    color: #f1f5f9;
    margin-bottom: 0.15rem;
  }
  .auth-feature-desc {
    font-size: 0.82rem;
    color: #94a3b8;
    line-height: 1.4;
  }

  /* Test mode banner */
  .test-banner {
    padding: 0.65rem 1rem;
    border-radius: 10px;
    background: rgba(56, 189, 248, 0.09);
    border: 1px solid rgba(56, 189, 248, 0.28);
    color: #bae6fd;
    font-size: 0.84rem;
    margin-bottom: 1rem;
  }
  .askit-empty {
    text-align: center;
    padding: 2.2rem 1.5rem;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.025);
    border: 1px dashed rgba(255, 255, 255, 0.12);
    color: #94a3b8;
    margin: 0.75rem 0;
  }
  .askit-empty h3 {
    color: #e2e8f0;
    margin: 0.4rem 0 0.25rem 0;
    font-size: 1.1rem;
  }
</style>
"""


def inject_custom_css() -> None:
    st.markdown(GLOBAL_CSS, unsafe_allow_html=True)


def render_page_header(badge: str, title: str, subtitle: str) -> None:
    st.markdown(
        f"""
        <div class="askit-page-head">
          <span class="askit-badge">{badge}</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        """,
        unsafe_allow_html=True,
    )


def format_file_size(size_bytes: int | None) -> str:
    if not size_bytes:
        return "—"
    if size_bytes < 1024:
        return f"{size_bytes} B"
    if size_bytes < 1024 * 1024:
        return f"{size_bytes / 1024:.1f} KB"
    return f"{size_bytes / (1024 * 1024):.1f} MB"


def render_sidebar_bot_picker() -> int | None:
    """Keep active_bot_id synced in session state and show a selector in the sidebar."""
    token = st.session_state.get("api_token")
    if not token:
        return None

    try:
        bots = list_chatbots(token)
    except ApiError as exc:
        st.sidebar.error(str(exc))
        return None

    if not bots:
        st.session_state["active_bot_id"] = None
        return None

    bot_map = {b["id"]: b["name"] for b in bots}
    current = st.session_state.get("active_bot_id")
    if current not in bot_map:
        current = bots[0]["id"]
        st.session_state["active_bot_id"] = current

    selected = st.sidebar.selectbox(
        "Active Chatbot",
        options=list(bot_map.keys()),
        index=list(bot_map.keys()).index(current),
        format_func=lambda bid: f"{bot_map[bid]} (#{bid})",
        key="sidebar_bot_selector",
    )
    st.session_state["active_bot_id"] = selected
    return selected
