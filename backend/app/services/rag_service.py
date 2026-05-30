from sqlalchemy.orm import Session
from langchain_core.prompts import ChatPromptTemplate

from app.services.vector_store_service import load_vector_store
from app.services.llm_service import get_llm
from app.db.models.chat_analytics import ChatAnalytics
from app.db.models.chat_history import ChatHistory

SYSTEM_PROMPT = """You are a helpful, friendly, and professional support assistant.
Answer the user's question using ONLY the provided knowledge base content.
Speak naturally and confidently, like a knowledgeable human expert.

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
    store: bool = True  # False = test/dashboard mode — no DB writes
):
    """
    Main RAG pipeline.

    Args:
        store: When True (default), saves ChatHistory + ChatAnalytics.
               When False (test/dashboard), returns the answer without storing anything.
    """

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
        search_kwargs={"k": 3}
    )

    # Retrieve relevant documents
    docs = retriever.invoke(question)

    # Build context
    context = "\n\n".join(
        [doc.page_content for doc in docs]
    )

    # Create prompt template and chain
    prompt_template = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        ("human", "Knowledge base content:\n{context}\n\nUser question: {question}"),
    ])

    # Load LLM
    llm = get_llm()
    chain = prompt_template | llm

    # Generate answer
    response = chain.invoke({"context": context, "question": question})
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
