FROM oven/bun:1-alpine
LABEL org.opencontainers.image.source=https://github.com/olabekkevold/dsync-api
WORKDIR /app

# Create the non-root user and the save directory it owns, so a fresh
# named volume mounted at /data/saves inherits appuser ownership.
RUN addgroup -S appgroup && adduser -S appuser -G appgroup \
 && mkdir -p /data/saves && chown appuser:appgroup /data/saves

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile --production

# App code stays root-owned (read-only for appuser).
COPY . .

USER appuser

EXPOSE 3000

CMD ["bun", "run", "src/index.ts"]
