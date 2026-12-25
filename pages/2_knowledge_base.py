"""Knowledge base page backed by FastAPI."""

import streamlit as st

from api_client import (
    ApiError,
    delete_document,
    list_chatbots,
    list_documents,
    rename_document,
    scrape_url,
    upload_document,
)
from ui_utils import format_file_size

token = st.session_state.get("api_token")
active_bot_id = st.session_state.get("active_bot_id")

st.title("Knowledge")

try:
    bots = list_chatbots(token)
except ApiError as err:
    st.error(str(err))
    st.stop()

bot = next((item for item in bots if item["id"] == active_bot_id), None)
if not bot:
    st.info("Create a chatbot in Chatbots first before uploading documents.")
    st.stop()

st.caption(f"Managing documents for **{bot['name']}** (`#{bot['id']}`)")

tab_upload, tab_url = st.tabs(["Upload Files", "Scrape Web Page"])

with tab_upload:
    uploaded_files = st.file_uploader(
        "Choose PDF, TXT, or DOCX files",
        type=["pdf", "txt", "docx"],
        accept_multiple_files=True,
    )
    if uploaded_files and st.button("Upload & Index Files", type="primary"):
        for uploaded in uploaded_files:
            try:
                result = upload_document(token, bot["id"], uploaded.name, uploaded.getvalue())
                st.success(f"Indexed **{uploaded.name}** ({result.get('chunks_created', 0)} chunks).")
            except ApiError as err:
                st.error(f"Failed to process **{uploaded.name}**: {err}")
        st.rerun()

with tab_url:
    with st.form("scrape_url_form"):
        url_input = st.text_input("Public Webpage URL", placeholder="https://example.com/about-us")
        scrape_btn = st.form_submit_button("Scrape & Index URL", type="primary")
        if scrape_btn:
            if not url_input.strip():
                st.error("Please enter a valid URL.")
            else:
                try:
                    result = scrape_url(token, bot["id"], url_input)
                    st.success(f"Scraped and indexed **{result.get('filename', url_input)}**.")
                    st.rerun()
                except ApiError as err:
                    st.error(f"Failed to scrape URL: {err}")

st.divider()

try:
    documents = list_documents(token, bot["id"])
except ApiError as err:
    st.error(str(err))
    st.stop()

st.subheader(f"Knowledge sources ({len(documents)})")

if not documents:
    st.info("No knowledge sources yet.")
else:
    for doc in documents:
        filename = doc.get("filename", "")
        is_url = filename.startswith(("http://", "https://"))
        with st.container(border=True):
            c_name, c_meta, c_actions = st.columns([3.5, 1.5, 2.2])
            with c_name:
                st.markdown(f"{'🌐' if is_url else '📄'} **{filename}**")
            with c_meta:
                st.caption(format_file_size(doc.get("file_size")))
            with c_actions:
                a1, a2, a3 = st.columns(3)
                if is_url:
                    a1.link_button("Open", filename, use_container_width=True)
                if a2.button("Rename", key=f"ren_btn_{doc['id']}", use_container_width=True):
                    st.session_state[f"renaming_{doc['id']}"] = not st.session_state.get(
                        f"renaming_{doc['id']}", False
                    )
                if a3.button("Delete", key=f"del_doc_btn_{doc['id']}", use_container_width=True):
                    st.session_state[f"confirm_del_doc_{doc['id']}"] = True

            if st.session_state.get(f"renaming_{doc['id']}"):
                with st.form(f"rename_form_{doc['id']}"):
                    new_name = st.text_input("New display name", value=filename)
                    if st.form_submit_button("Save", type="primary"):
                        try:
                            rename_document(token, doc["id"], new_name)
                            st.session_state.pop(f"renaming_{doc['id']}", None)
                            st.success("Renamed document.")
                            st.rerun()
                        except ApiError as err:
                            st.error(str(err))

            if st.session_state.get(f"confirm_del_doc_{doc['id']}"):
                st.warning(f"Delete **{filename}**?")
                dy, dn = st.columns(2)
                if dy.button("Confirm Delete", key=f"yes_del_doc_{doc['id']}", type="primary"):
                    try:
                        delete_document(token, doc["id"])
                        st.session_state.pop(f"confirm_del_doc_{doc['id']}", None)
                        st.success("Knowledge source deleted.")
                        st.rerun()
                    except ApiError as err:
                        st.error(str(err))
                if dn.button("Cancel", key=f"no_del_doc_{doc['id']}"):
                    st.session_state.pop(f"confirm_del_doc_{doc['id']}", None)
                    st.rerun()
