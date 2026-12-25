import os
from pathlib import Path

import requests
from dotenv import load_dotenv


ROOT_DIR = Path(__file__).resolve().parent
load_dotenv(ROOT_DIR / ".env")
load_dotenv(ROOT_DIR / "backend" / ".env")


API_BASE_URL = os.getenv("ASKIT_API_BASE_URL", "http://127.0.0.1:8000").rstrip("/")


class ApiError(Exception):
    pass


def request(method: str, path: str, token: str | None = None, **kwargs):
    headers = dict(kwargs.pop("headers", {}) or {})
    if token:
        headers["Authorization"] = f"Bearer {token}"

    try:
        response = requests.request(
            method,
            f"{API_BASE_URL}{path}",
            headers=headers,
            timeout=kwargs.pop("timeout", 30),
            **kwargs,
        )
    except requests.RequestException as exc:
        raise ApiError(f"Could not reach the Ask.it API: {exc}") from exc

    if not response.ok:
        try:
            detail = response.json().get("detail", response.text)
        except ValueError:
            detail = response.text
        raise ApiError(str(detail))

    if not response.content:
        return None
    return response.json()


def signup(email: str, password: str) -> dict:
    return request("POST", "/auth/signup", json={"email": email, "password": password})


def login(email: str, password: str) -> dict:
    return request(
        "POST",
        "/auth/login",
        data={"username": email, "password": password},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )


def current_user(token: str) -> dict:
    return request("GET", "/auth/me", token=token)


def list_chatbots(token: str) -> list:
    result = request("GET", "/chatbot/", token=token)
    return result if isinstance(result, list) else []


def create_chatbot(token: str, payload: dict) -> dict:
    return request("POST", "/chatbot/", token=token, json=payload)


def update_chatbot(token: str, chatbot_id: int, payload: dict) -> dict:
    return request("PATCH", f"/chatbot/{chatbot_id}", token=token, json=payload)


def delete_chatbot(token: str, chatbot_id: int) -> dict:
    return request("DELETE", f"/chatbot/{chatbot_id}", token=token)


def list_documents(token: str, chatbot_id: int) -> list:
    result = request("GET", "/upload/", token=token, params={"chatbot_id": chatbot_id})
    return result if isinstance(result, list) else []


def upload_document(token: str, chatbot_id: int, filename: str, content: bytes) -> dict:
    return request(
        "POST",
        "/upload/",
        token=token,
        params={"chatbot_id": chatbot_id},
        files={"file": (filename, content)},
    )


def scrape_url(token: str, chatbot_id: int, url: str) -> dict:
    return request("POST", "/upload/url", token=token, json={"chatbot_id": chatbot_id, "url": url})


def rename_document(token: str, document_id: int, filename: str) -> dict:
    return request("PATCH", f"/upload/{document_id}", token=token, json={"filename": filename})


def delete_document(token: str, document_id: int) -> dict:
    return request("DELETE", f"/upload/{document_id}", token=token)


def chat_history(token: str, chatbot_id: int) -> list:
    result = request("GET", f"/chat/history/{chatbot_id}", token=token)
    return result if isinstance(result, list) else []


def analytics(token: str, chatbot_id: int) -> list:
    result = request("GET", f"/analytics/{chatbot_id}", token=token)
    return result if isinstance(result, list) else []


def health() -> dict:
    return request("GET", "/")


def stream_chat(token: str, payload: dict):
    try:
        response = requests.post(
            f"{API_BASE_URL}/chat/",
            headers={"Authorization": f"Bearer {token}"},
            json=payload,
            stream=True,
            timeout=120,
        )
    except requests.RequestException as exc:
        raise ApiError(f"Could not reach the Ask.it API: {exc}") from exc

    if not response.ok:
        try:
            detail = response.json().get("detail", response.text)
        except ValueError:
            detail = response.text
        raise ApiError(str(detail))

    for line in response.iter_lines(decode_unicode=True):
        if line:
            yield line
