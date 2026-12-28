FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv ffmpeg ca-certificates \
    && python3 -m venv /opt/video-tools \
    && /opt/video-tools/bin/pip install --upgrade --no-cache-dir 'yt-dlp[default]' \
    && rm -rf /var/lib/apt/lists/*
ENV PATH="/opt/video-tools/bin:$PATH" HOST=0.0.0.0
WORKDIR /app
COPY package.json server.mjs stats.mjs index.html app.js style.css stats.html stats.js i18n.js ./
CMD ["node", "server.mjs"]
