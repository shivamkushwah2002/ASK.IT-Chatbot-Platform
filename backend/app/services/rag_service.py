from sqlalchemy.orm import Session
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.output_parsers import StrOutputParser
import json

from app.services.vector_store_service import load_vector_store
from app.services.llm_service import get_llm
from app.db.models.chat_analytics import ChatAnalytics
from app.db.models.chat_history import ChatHistory
from app.db.models.chatbot import Chatbot

CONDENSE_QUESTION_SYSTEM_PROMPT = """Given a chat history and the latest user question \
which might reference context in the chat history, formulate a standalone question \
which can be understood without the chat history. Do NOT answer the question, \
just reformulate it if needed and otherwise return it as is. Do NOT wrap the question in quotes."""


SYSTEM_PROMPT = """You are a helpful, friendly, and professional support assistant.
Answer the user's question using ONLY the provided knowledge base content.
Speak naturally and confidently, like a knowledgeable human expert."""

RULES ="""
STRICT RULES:
1. Ground your answers strictly in the provided knowledge base content. Do NOT make up or assume any information.
2. NEVER mention technical terms like "documents", "context", "uploaded files", "AI", "language model", "knowledge base", "database", or "knowledge base content".
3. Do NOT refer to yourself as an AI, a chatbot, or a system. Act like a real person responding.
4. Keep answers concise, conversational, and direct. Avoid overwhelming lists or bullet points unless necessary.
5. If the answer cannot be found in the provided knowledge base, you MUST reply with EXACTLY this sentence and absolutely NOTHING else:
"I don't have details on that right now — is there anything else I can help you with?"
CRITICAL: Do NOT explain why you do not know. Do NOT mention that the topic is not found, not mentioned, or not in the context. Do NOT say "SQL is not mentioned...", "This is not mentioned...", or "Based on the context...". Any explanation or extra text is strictly forbidden. Simply output the exact sentence above.
6. Do NOT start your response with "I" or repeat the question back to the user.
"""

UNRESOLVED_SIGNALS = [
    "don't have details on that right now",
    "outside what i can help",
    "i cannot help with",
    "i do not have information",
    "i don't know",
    "could not find relevant information",
]


def ask_question(
    question: str,
    chatbot_id: int,
    db: Session,
    session_id: str | None = None,
    store: bool = True,  # False = test/dashboard mode — no DB writes
    system_prompt: str | None = None,
    temperature: float | None = None
):
    """
    Main RAG pipeline with Conversational Memory support.
    """
    # Fetch chatbot customization settings
    chatbot = db.query(Chatbot).filter(Chatbot.id == chatbot_id).first()
    
    active_prompt = system_prompt
    if active_prompt is None:
        active_prompt = chatbot.system_prompt if chatbot and chatbot.system_prompt else SYSTEM_PROMPT
        
    active_temp = temperature
    if active_temp is None:
        active_temp = chatbot.temperature if chatbot and chatbot.temperature is not None else 0.3

    # Load vector store — may not exist if all documents were deleted
    try:
        vectorstore = load_vector_store(chatbot_id)
    except Exception:
        return {
            "question": question,
            "answer": "No documents have been uploaded to this chatbot yet. Please upload the documents in the Knowledge Base first.",
            "sources_used": 0,
            "sources": []
        }

    # Retriever
    retriever = vectorstore.as_retriever(
        search_kwargs={"k": 5}
    )

    # Fetch previous chat history for session_id
    history_messages = []
    if session_id:
        history_records = (
            db.query(ChatHistory)
            .filter(ChatHistory.chatbot_id == chatbot_id, ChatHistory.session_id == session_id)
            .order_by(ChatHistory.created_at.asc())
            .all()
        )
        for record in history_records:
            history_messages.append(("human", record.user_query))
            history_messages.append(("ai", record.ai_response))

    # Reformulate question if chat history is present
    standalone_question = question
    llm = get_llm(temperature=active_temp)
    if history_messages:
        try:
            condense_prompt = ChatPromptTemplate.from_messages([
                ("system", CONDENSE_QUESTION_SYSTEM_PROMPT),
                MessagesPlaceholder(variable_name="chat_history"),
                ("human", "{question}"),
            ])
            condense_chain = condense_prompt | llm | StrOutputParser()
            standalone_question = condense_chain.invoke({
                "chat_history": history_messages,
                "question": question
            })
            print(f"Condensed question: {standalone_question}")
        except Exception as e:
            print(f"Failed to condense question: {e}")

    # Retrieve relevant documents
    docs = retriever.invoke(standalone_question)

    # Build context
    context = "\n\n".join(
        [doc.page_content for doc in docs]
    )

    # Create prompt template and chain
    prompt_template = ChatPromptTemplate.from_messages([
        ("system", active_prompt),
        ("system", RULES),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "Knowledge base content:\n{context}\n\nUser question: {question}"),
    ])
    chain = prompt_template | llm

    # Generate answer
    response = chain.invoke({
        "context": context,
        "chat_history": history_messages,
        "question": question
    })
    print("llm call")

    # Only persist to DB for real end-user conversations
    if store:
        resolved = not any(signal in response.content.lower() for signal in UNRESOLVED_SIGNALS)
        analytics = ChatAnalytics(
            chatbot_id=chatbot_id,
            user_query_summary=question[:120],
            bot_response_summary=response.content[:250],
            resolved=resolved
        )

        chat = ChatHistory(
            chatbot_id=chatbot_id,
            user_query=question,
            ai_response=response.content,
            session_id=session_id
        )

        db.add(analytics)
        db.add(chat)
        db.commit()

    return {
        "question": question,
        "answer": response.content,
        "sources_used": len(docs),
        "sources": [
            {
                "content": doc.page_content[:300]
            }
            for doc in docs
        ]
    }


async def stream_ask_question(
    question: str,
    chatbot_id: int,
    db: Session,
    session_id: str | None = None,
    store: bool = True,
    system_prompt: str | None = None,
    temperature: float | None = None
):
    """
    Asynchronous streaming RAG generator.
    Yields chunks in SSE format:
      data: {"t": "token"}
    And a final metadata payload:
      data: {"status": "done", "answer": "full_response", "sources_used": N, "sources": [...]}
    """
    # Fetch chatbot customization settings
    chatbot = db.query(Chatbot).filter(Chatbot.id == chatbot_id).first()
    
    active_prompt = system_prompt
    if active_prompt is None:
        active_prompt = chatbot.system_prompt if chatbot and chatbot.system_prompt else SYSTEM_PROMPT
        
    active_temp = temperature
    if active_temp is None:
        active_temp = chatbot.temperature if chatbot and chatbot.temperature is not None else 0.3

    # Load vector store — may not exist if all documents were deleted
    try:
        vectorstore = load_vector_store(chatbot_id)
    except Exception:
        err_msg = "No documents have been uploaded to this chatbot yet. Please upload the documents in the Knowledge Base first."
        yield f"data: {json.dumps({'t': err_msg})}\n\n"
        yield f"data: {json.dumps({'status': 'done', 'answer': err_msg, 'sources_used': 0, 'sources': []})}\n\n"
        return

    # Retriever
    retriever = vectorstore.as_retriever(
        search_kwargs={"k": 3}
    )

    # Fetch previous chat history for session_id
    history_messages = []
    if session_id:
        history_records = (
            db.query(ChatHistory)
            .filter(ChatHistory.chatbot_id == chatbot_id, ChatHistory.session_id == session_id)
            .order_by(ChatHistory.created_at.asc())
            .all()
        )
        for record in history_records:
            history_messages.append(("human", record.user_query))
            history_messages.append(("ai", record.ai_response))

    # Reformulate question if chat history is present
    standalone_question = question
    llm = get_llm(temperature=active_temp)
    if history_messages:
        try:
            condense_prompt = ChatPromptTemplate.from_messages([
                ("system", CONDENSE_QUESTION_SYSTEM_PROMPT),
                ("system", RULES),
                MessagesPlaceholder(variable_name="chat_history"),
                ("human", "{question}"),
            ])
            condense_chain = condense_prompt | llm | StrOutputParser()
            standalone_question = condense_chain.invoke({
                "chat_history": history_messages,
                "question": question
            })
        except Exception as e:
            print(f"Failed to condense query in stream: {e}")

    # Retrieve relevant documents
    docs = retriever.invoke(standalone_question)

    # Build context
    context = "\n\n".join(
        [doc.page_content for doc in docs]
    )

    # Create prompt template and chain
    prompt_template = ChatPromptTemplate.from_messages([
        ("system", active_prompt),
        ("system", RULES),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "Knowledge base content:\n{context}\n\nUser question: {question}"),
    ])
    chain = prompt_template | llm

    # Stream the tokens asynchronously
    full_response = ""
    async for chunk in chain.astream({
        "context": context,
        "chat_history": history_messages,
        "question": question
    }):
        content = chunk.content
        full_response += content
        yield f"data: {json.dumps({'t': content})}\n\n"

    # Only persist to DB for real end-user conversations
    if store:
        resolved = not any(signal in full_response.lower() for signal in UNRESOLVED_SIGNALS)
        analytics = ChatAnalytics(
            chatbot_id=chatbot_id,
            user_query_summary=question[:120],
            bot_response_summary=full_response[:250],
            resolved=resolved
        )

        chat = ChatHistory(
            chatbot_id=chatbot_id,
            user_query=question,
            ai_response=full_response,
            session_id=session_id
        )

        db.add(analytics)
        db.add(chat)
        db.commit()

    # Yield the final payload with metadata
    sources = [{"content": doc.page_content[:300]} for doc in docs]
    final_payload = {
        "status": "done",
        "answer": full_response,
        "sources_used": len(docs),
        "sources": sources
    }
    yield f"data: {json.dumps(final_payload)}\n\n"


def stream_answer_chunks(
    question: str,
    chatbot_id: int,
    db: Session,
    history_messages: list[tuple[str, str]] | None = None,
    session_id: str | None = None,
    store: bool = False,
    system_prompt: str | None = None,
    temperature: float | None = None,
):
    """
    Synchronous streaming RAG generator for Streamlit's st.write_stream().
    Yields plain text chunks directly and optionally persists ChatHistory/ChatAnalytics.
    """
    chatbot = db.query(Chatbot).filter(Chatbot.id == chatbot_id).first()

    active_prompt = (
        system_prompt
        if system_prompt is not None
        else (chatbot.system_prompt if chatbot and chatbot.system_prompt else SYSTEM_PROMPT)
    )
    active_temp = (
        temperature
        if temperature is not None
        else (chatbot.temperature if chatbot and chatbot.temperature is not None else 0.3)
    )

    try:
        vectorstore = load_vector_store(chatbot_id)
    except Exception:
        yield "No documents have been uploaded to this chatbot yet. Please upload documents in the Knowledge Base first."
        return

    retriever = vectorstore.as_retriever(search_kwargs={"k": 4})

    msgs = list(history_messages or [])
    if not msgs and session_id:
        history_records = (
            db.query(ChatHistory)
            .filter(ChatHistory.chatbot_id == chatbot_id, ChatHistory.session_id == session_id)
            .order_by(ChatHistory.created_at.asc())
            .all()
        )
        for record in history_records:
            msgs.append(("human", record.user_query))
            msgs.append(("ai", record.ai_response))

    llm = get_llm(temperature=active_temp)
    standalone_question = question
    if msgs:
        try:
            condense_prompt = ChatPromptTemplate.from_messages([
                ("system", CONDENSE_QUESTION_SYSTEM_PROMPT),
                MessagesPlaceholder(variable_name="chat_history"),
                ("human", "{question}"),
            ])
            condense_chain = condense_prompt | llm | StrOutputParser()
            standalone_question = condense_chain.invoke({
                "chat_history": msgs,
                "question": question,
            })
        except Exception as e:
            print(f"Failed to condense query in stream_answer_chunks: {e}")

    docs = retriever.invoke(standalone_question)
    context = "\n\n".join([doc.page_content for doc in docs])

    prompt_template = ChatPromptTemplate.from_messages([
        ("system", active_prompt),
        ("system", RULES),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "Knowledge base content:\n{context}\n\nUser question: {question}"),
    ])
    chain = prompt_template | llm

    full_response = ""
    for chunk in chain.stream({
        "context": context,
        "chat_history": msgs,
        "question": question,
    }):
        content = chunk.content or ""
        if content:
            full_response += content
            yield content

    if store:
        resolved = not any(signal in full_response.lower() for signal in UNRESOLVED_SIGNALS)
        db.add(ChatAnalytics(
            chatbot_id=chatbot_id,
            user_query_summary=question[:120],
            bot_response_summary=full_response[:250],
            resolved=resolved,
        ))
        db.add(ChatHistory(
            chatbot_id=chatbot_id,
            user_query=question,
            ai_response=full_response,
            session_id=session_id,
        ))
        db.commit()


