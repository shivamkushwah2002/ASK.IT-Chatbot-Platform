# API overview

The FastAPI dashboard API is JWT/OAuth2-based. Send a bearer token:

```text
Authorization: Bearer <access_token>
```

## Authentication

| Method | Path | Description |
|---|---|---|
| POST | `/auth/signup` | Create a user and return a JWT |
| POST | `/auth/login` | OAuth2 password login and JWT |
| GET | `/auth/me` | Return the authenticated user |

## Chatbots

| Method | Path | Description |
|---|---|---|
| GET | `/chatbot/` | List owned chatbots |
| POST | `/chatbot/` | Create a chatbot |
| PATCH | `/chatbot/{chatbot_id}` | Update a chatbot |
| DELETE | `/chatbot/{chatbot_id}` | Delete a chatbot and related data |

## Documents

| Method | Path | Description |
|---|---|---|
| POST | `/upload/` | Upload and index a file |
| POST | `/upload/url` | Scrape and index a URL |
| GET | `/upload/?chatbot_id=<id>` | List documents |
| PATCH | `/upload/{doc_id}` | Rename document display name |
| DELETE | `/upload/{doc_id}` | Delete document and rebuild index |

## Chat and analytics

| Method | Path | Description |
|---|---|---|
| POST | `/chat/` | Stream test-chat response over SSE |
| GET | `/chat/history/{chatbot_id}` | List owned chatbot history |
| GET | `/analytics/{chatbot_id}` | List owned chatbot analytics |

## Public widget

| Method | Path | Description |
|---|---|---|
| POST | `/public/chat/{chatbot_id}` | Public streaming chat |
| GET | `/static/widget.js` | Widget JavaScript |

Public route availability and persistence behavior must be reviewed before deployment.

## API documentation

When FastAPI is running, open `/docs` for interactive Swagger documentation and `/openapi.json` for the machine-readable contract.

