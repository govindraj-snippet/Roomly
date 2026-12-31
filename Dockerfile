FROM python:3.13-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 ROOMLY_HOSTS=localhost,127.0.0.1
COPY backend/requirements.txt backend/
RUN pip install --no-cache-dir -r backend/requirements.txt && mkdir var && chown 10001:10001 var
COPY backend/*.py backend/
COPY frontend/ frontend/
COPY data/postal.json.gz data/
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/locations',timeout=3)"
CMD ["python", "-m", "uvicorn", "backend.server:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log"]
