from langchain_ollama import ChatOllama

def get_llm():
    """
    Returns Ollama LLM instance
    """
    llm = ChatOllama(
        model="llama3"
    )

    return llm