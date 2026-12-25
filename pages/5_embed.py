"""Embed Widget page — customize and copy the floating widget snippet (Option B)."""

import streamlit as st
import streamlit.components.v1 as components

from api_client import ApiError, list_chatbots

user_id = st.session_state["user_id"]
active_bot_id = st.session_state.get("active_bot_id")

st.title("Deploy")
st.caption("Configure and publish the chatbot on a website.")

try:
    bots = list_chatbots(st.session_state.get("api_token"))
except ApiError as err:
    st.error(str(err))
    st.stop()

bot = next((item for item in bots if item["id"] == active_bot_id), None)

chatbot_id = bot["id"] if bot else "YOUR_CHATBOT_ID"

col_cfg, col_prev = st.columns([1.1, 1])

with col_cfg:
    st.subheader("Appearance")
    api_base_url = st.text_input(
        "Deployment API URL",
        value="http://127.0.0.1:8000",
        help="Public URL of the chatbot service.",
    )
    color = st.color_picker("Primary Color", value="#ff4f00")
    size = st.slider("Button Size (px)", min_value=40, max_value=72, value=56)
    position = st.selectbox(
        "Position",
        options=["bottom-right", "bottom-left", "top-right", "top-left"],
    )
    greeting = st.text_area(
        "Greeting Message",
        value="Hi! How can I help you today?",
        height=70,
    )

    snippet = f"""<!--Start of Ask.it widget-->
<script>
  window.AskItConfig = {{
    apiBaseUrl: "{api_base_url.rstrip('/')}",
    chatbotId: {chatbot_id},
    primaryColor: "{color}",
    greeting: "{greeting.replace('"', '\\"')}",
    position: "{position}",
    buttonSize: {size}
  }};
</script>
<script src="{api_base_url.rstrip('/')}/static/widget.js"></script>
<!--End of Ask.it widget-->"""

    st.subheader("Embed Code")
    st.code(snippet, language="html")
    st.caption("Paste this snippet immediately before the closing `</body>` tag.")
    # with st.expander("Developer setup"):
    #     st.code("uvicorn widget_server:app --port 8000", language="bash")

with col_prev:
    st.subheader("Live Preview")
    pos_css = {
        "bottom-right": "bottom: 18px; right: 18px;",
        "bottom-left": "bottom: 18px; left: 18px;",
        "top-right": "top: 18px; right: 18px;",
        "top-left": "top: 18px; left: 18px;",
    }[position]
    box_pos_css = (
        f"top: {size + 28}px; {'right' if 'right' in position else 'left'}: 18px;"
        if "top" in position
        else f"bottom: {size + 28}px; {'right' if 'right' in position else 'left'}: 18px;"
    )
    bot_title = bot["name"] if bot else "Ask.it Assistant"
    safe_greeting = greeting.replace("<", "&lt;").replace(">", "&gt;")

    preview_html = f"""
    <div style="position:relative; height:430px; border-radius:14px; background:#11131b;
                border:1px solid rgba(255,255,255,0.1); overflow:hidden; font-family:system-ui,sans-serif;">
      <div style="padding:18px; color:#64748b; font-size:13px;">
        <div style="height:10px; width:45%; background:#1f2433; border-radius:4px; margin-bottom:10px;"></div>
        <div style="height:8px; width:80%; background:#1a1e2b; border-radius:4px; margin-bottom:6px;"></div>
        <div style="height:8px; width:68%; background:#1a1e2b; border-radius:4px;"></div>
        <p style="margin-top:24px; font-size:12px;">Your website preview</p>
      </div>

      <div style="position:absolute; {box_pos_css} width:260px; height:290px; background:#181b25;
                  border:1px solid rgba(255,255,255,0.12); border-radius:14px; display:flex;
                  flex-direction:column; overflow:hidden; box-shadow:0 16px 40px rgba(0,0,0,0.45);">
        <div style="background:{color}; color:#fff; padding:11px 14px; font-weight:600; font-size:13px;">
          {bot_title}
        </div>
        <div style="flex:1; padding:12px; color:#e2e8f0; font-size:12.5px;">
          <div style="background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.08);
                      padding:8px 11px; border-radius:12px; max-width:85%; line-height:1.4;">
            {safe_greeting}
          </div>
        </div>
        <div style="padding:8px 10px; border-top:1px solid rgba(255,255,255,0.08);
                    color:#64748b; font-size:12px;">
          Type a message…
        </div>
      </div>

      <div style="position:absolute; {pos_css} width:{size}px; height:{size}px; border-radius:50%;
                  background:{color}; color:#fff; display:flex; align-items:center;
                  justify-content:center; font-size:22px; box-shadow:0 6px 20px {color}66;">
        💬
      </div>
    </div>
    """
    components.html(preview_html, height=450)
