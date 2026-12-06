FROM node:22-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates poppler-utils python3 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NODE_ENV=production PORT=10000
COPY --chown=node:node server.mjs document.mjs local-model.mjs samples.mjs read-docx.py ./
COPY --chown=node:node public/ ./public/
USER node
EXPOSE 10000
CMD ["node", "server.mjs"]
