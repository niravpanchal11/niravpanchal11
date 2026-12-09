FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

WORKDIR /app

# Install dependencies first for better layer caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Backend: FastAPI app, chatbot responder and its shared knowledge file
COPY app.py chatbot_kb.py ./
COPY supabase/functions/_shared/chatbot-knowledge.json supabase/functions/_shared/chatbot-knowledge.json

# Frontend served by the same container
COPY index.html about.html contact.html project.html workexperience.html ai_ml_data_engineer_resume_nirav_panchal.pdf ./
COPY css ./css
COPY js ./js
COPY image ./image

# Run as a non-root user
RUN useradd --create-home --uid 10001 appuser && chown -R appuser /app
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python -c "import os,urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.environ.get(\"PORT\",\"8000\")}/health', timeout=4)" || exit 1

# PORT can be overridden by the hosting platform
CMD ["sh", "-c", "uvicorn app:app --host 0.0.0.0 --port ${PORT} --proxy-headers --forwarded-allow-ips '*'"]
