import os 

from langchain_community.vectorstores import FAISS

from app.services.embedding_service import get_embedding_model

def create_vector_store(chunks, user_id: int):
    """
    Creates and saves FAISS vector store
    """
    embeddings = get_embedding_model()

    vectorstore = FAISS.from_documents(chunks, embeddings)

    save_path = f"vectorstores/user_{user_id}"

    os.makedirs(save_path, exist_ok=True)

    vectorstore.save_local(save_path)

    return save_path



def load_vector_store(user_id: int):
    """
    Loads existing FAISS vector store
    """
    embeddings = get_embedding_model()

    path = f"vectorstores/user_{user_id}"

    vectorstore = FAISS.load_local(
        path,
        embeddings,
        allow_dangerous_deserialization=True
    )

    return vectorstore
