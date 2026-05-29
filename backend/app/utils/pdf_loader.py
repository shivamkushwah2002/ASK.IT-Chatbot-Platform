"""PDF Document Loading Module

Handles extraction of text content from PDF files using LangChain's PyPDFLoader.
Used in RAG pipeline to convert PDF documents into processable text.
"""
from langchain_community.document_loaders import PyPDFLoader

def load_pdf(file_path: str):
    """
    Loads PDF and  returns LangChain Documents
    """
    loader = PyPDFLoader(file_path)

    documents = loader.load()

    return documents
