"""Test chat page served through the FastAPI backend."""

import json
import streamlit as st

from api_client import ApiError, list_chatbots, stream_chat

token = st.session_state.get("api_token")
active_bot_id = st.session_state.get("active_bot_id")

st.title("Test Chat")

try:
    bots = list_chatbots(token)
except ApiError as err:
    st.error(str(err))
    st.stop()

bot = next((item for item in bots if item["id"] == active_bot_id), None)
if not bot:
    st.info("Select or create a chatbot in Chatbots to start chatting.")
    st.stop()

st.caption(
    f"**{bot['name']}** (`#{bot['id']}`) · Domain: `{bot.get('domain') or 'customer_support'}`"
)

msg_key = f"test_messages_{bot['id']}"
if msg_key not in st.session_state:
    st.session_state[msg_key] = []

col_head, col_reset = st.columns([4, 1])
with col_head:
    if bot.get("description"):
        st.caption(bot["description"])
with col_reset:
    if st.button("Reset Chat", use_container_width=True, disabled=not st.session_state[msg_key]):
        st.session_state[msg_key] = []
        st.rerun()

st.info("Test Mode — conversations here are not saved to history or analytics.")

for msg in st.session_state[msg_key]:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

user_prompt = st.chat_input(f"Ask a question about {bot['name']}...")

if user_prompt:
    st.session_state[msg_key].append({"role": "user", "content": user_prompt})
    with st.chat_message("user"):
        st.markdown(user_prompt)

    def stream_response():
        full_response = ""
        try:
            for line in stream_chat(token, {
                "chatbot_id": bot["id"],
                "question": user_prompt,
                "system_prompt": bot.get("system_prompt"),
                "temperature": bot.get("temperature"),
            }):
                if not line.startswith("data:"):
                    continue
                payload = json.loads(line[5:].strip())
                if "t" in payload:
                    chunk = payload["t"]
                    full_response += chunk
                    yield chunk
                elif payload.get("status") == "done" and not full_response:
                    yield payload.get("answer", "")
        except (ApiError, json.JSONDecodeError) as err:
            yield f"Error generating response: {err}"

    with st.chat_message("assistant"):
        response_text = st.write_stream(stream_response())

    st.session_state[msg_key].append({"role": "assistant", "content": str(response_text)})
    st.rerun()
