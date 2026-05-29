from sqlalchemy.orm import Session

from app.services.vector_store_service import load_vector_store
from app.services.llm_service import get_llm
from app.db.models.chat_analytics import ChatAnalytics

from app.db.models.chat_history import ChatHistory


def ask_question(
    question: str,
    chatbot_id: int,
    db: Session
):
    """
    Main RAG pipeline
    """

    # Load vector store
    vectorstore = load_vector_store(chatbot_id)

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

    # Prompt
    prompt = f"""
You are an AI assistant.

Answer ONLY from the provided context.

If answer is not available in context, say:
"I could not find relevant information in the uploaded documents."

Context:
{context}

Question:
{question}

Answer:
"""

    # Load LLM
    llm = get_llm()

    # Generate answer
    response = llm.invoke(prompt)

    analytics = ChatAnalytics(
        chatbot_id=chatbot_id,
        user_query_summary = question[:120],
        bot_response_summary=response.content[:250],
        resolved=(
            "coult not find relevant information"
            not in response.content.lower() # type:ignore
        )
    )

    # Save chat history
    chat = ChatHistory(
        chatbot_id=chatbot_id,
        user_query=question,
        ai_response=response.content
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