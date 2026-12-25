# Setup and configuration

## Python environment

Python 3.11 or 3.12 is recommended.

From repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

## Environment

Copy `.env.example` to `.env` and set:

```dotenv
DATABASE_URL=sqlite:///backend/askit.db
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
JWT_SECRET=replace-with-a-long-random-secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=http://127.0.0.1:8501
```

Streamlit also reads:

```dotenv
ASKIT_API_BASE_URL=http://127.0.0.1:8000
```

FastAPI and Streamlit settings may be loaded from repository-root or backend `.env` locations. Keep secret values out of source control.

## Run FastAPI

From repository root:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

Or from `backend/`:

```powershell
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

## Run Streamlit

From repository root:

```powershell
.\.venv\Scripts\python.exe -m streamlit run app.py --server.port 8501
```

## SQLite

Back up `backend/askit.db` before schema or migration experiments. Application startup uses SQLAlchemy table creation; Alembic should not be run blindly against existing local data.

