"""PDF Document Loading Module

Handles extraction of text content from PDF files using LangChain's PyPDFLoader.
Used in RAG pipeline to convert PDF documents into processable text.
"""
import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_core.documents import Document as LangChainDocument

def load_pdf(file_path: str):
    """
    General document loader: parses PDF, DOCX, TXT, or text fallback
    and returns a list of LangChain Document objects.
    """
    ext = os.path.splitext(file_path)[1].lower()
    
    if ext == ".pdf":
        loader = PyPDFLoader(file_path)
        return loader.load()
    elif ext in (".txt", ".text", ".html"):
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        return [LangChainDocument(page_content=content, metadata={"source": file_path})]
    elif ext == ".docx":
        import docx2txt
        content = docx2txt.process(file_path)
        return [LangChainDocument(page_content=content, metadata={"source": file_path})]
    else:
        # Default fallback: load as plain text
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        return [LangChainDocument(page_content=content, metadata={"source": file_path})]
