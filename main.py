"""Codex CLI API — FastAPI wrapper for remote Codex execution"""
import subprocess, os, shutil
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn

app = FastAPI(title="Codex API")

class ExecRequest(BaseModel):
    prompt: str
    max_tokens: int = 4096

@app.get("/health")
def health():
    return {"status": "ok", "codex": shutil.which("codex") or "not found"}

@app.post("/exec")
def exec_codex(req: ExecRequest):
    codex_path = os.environ.get("CODEX_PATH", "codex")
    try:
        result = subprocess.run(
            [codex_path, "exec", req.prompt, "--max-output", str(req.max_tokens)],
            capture_output=True, text=True, timeout=120,
            env={**os.environ, "NO_COLOR": "1"}
        )
        return {"stdout": result.stdout, "stderr": result.stderr, "code": result.returncode}
    except subprocess.TimeoutExpired:
        raise HTTPException(504, "timeout")
    except Exception as e:
        raise HTTPException(500, str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
