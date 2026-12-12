FROM python:3.11-slim

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    HOME=/tmp

RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    libreoffice-writer \
    fonts-noto-core \
    fonts-noto-extra \
    fontconfig \
    libfreetype6 \
    && rm -rf /var/lib/apt/lists/* \
    && fc-cache -fv \
    && fc-list : family style | grep -i "gujarati"

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .

EXPOSE 8080
CMD ["sh", "-c", "uvicorn app:app --host 0.0.0.0 --port ${PORT:-8080}"]
