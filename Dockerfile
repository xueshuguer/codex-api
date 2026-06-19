FROM python:3.12-slim
RUN pip install fastapi uvicorn pydantic
RUN npm install -g @zed-industries/codex
COPY main.py .
CMD ["python", "main.py"]
