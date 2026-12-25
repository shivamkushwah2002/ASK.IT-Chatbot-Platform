"""Start Ask.it's FastAPI backend and Streamlit frontend."""

import os
import subprocess
import sys
import time
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
FASTAPI_HOST = os.getenv("ASKIT_API_HOST", "127.0.0.1")
FASTAPI_PORT = os.getenv("ASKIT_API_PORT", "8000")
STREAMLIT_HOST = os.getenv("ASKIT_STREAMLIT_HOST", "127.0.0.1")
STREAMLIT_PORT = os.getenv("ASKIT_STREAMLIT_PORT", "8501")


def build_commands() -> list[list[str]]:
    python = sys.executable
    fastapi = [
        python,
        "-m",
        "uvicorn",
        "app.main:app",
        "--host",
        FASTAPI_HOST,
        "--port",
        FASTAPI_PORT,
    ]
    streamlit = [
        python,
        "-m",
        "streamlit",
        "run",
        str(ROOT_DIR / "app.py"),
        "--server.address",
        STREAMLIT_HOST,
        "--server.port",
        STREAMLIT_PORT,
        "--browser.gatherUsageStats",
        "false",
    ]
    return [fastapi, streamlit]


def main() -> int:
    os.environ.setdefault("ASKIT_API_BASE_URL", f"http://{FASTAPI_HOST}:{FASTAPI_PORT}")

    fastapi_cmd, streamlit_cmd = build_commands()
    processes: list[subprocess.Popen] = []

    try:
        processes.append(
            subprocess.Popen(
                fastapi_cmd,
                cwd=BACKEND_DIR,
                env=os.environ.copy(),
            )
        )
        processes.append(
            subprocess.Popen(
                streamlit_cmd,
                cwd=ROOT_DIR,
                env=os.environ.copy(),
            )
        )

        print(f"FastAPI: http://{FASTAPI_HOST}:{FASTAPI_PORT}")
        print(f"Streamlit: http://{STREAMLIT_HOST}:{STREAMLIT_PORT}")
        print("Press Ctrl+C to stop both processes.")

        while True:
            for process in processes:
                exit_code = process.poll()
                if exit_code is not None:
                    raise RuntimeError(
                        f"A process exited unexpectedly with status {exit_code}. "
                        "FastAPI and Streamlit will be stopped."
                    )
            time.sleep(1)
    except (KeyboardInterrupt, RuntimeError) as exc:
        if isinstance(exc, RuntimeError):
            print(exc, file=sys.stderr)
        return_code = 1 if isinstance(exc, RuntimeError) else 0
    finally:
        for process in processes:
            if process.poll() is None:
                process.terminate()
        for process in processes:
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()

    return return_code


if __name__ == "__main__":
    raise SystemExit(main())
