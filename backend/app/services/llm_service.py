from langchain_ollama import ChatOllama

def get_llm(temperature: float = 0.3):
    """
    Returns Ollama LLM instance with custom temperature
    """
    llm = ChatOllama(
        model="llama3.2",
        temperature=temperature
    )

    return llm