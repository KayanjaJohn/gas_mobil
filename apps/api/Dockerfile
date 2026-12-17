# ── Build stage ─────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --include=dev --legacy-peer-deps

# Copy source and build
COPY . .
RUN npm run build

# ── Production stage ────────────────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app
ENV UPLOAD_DIR=/app/uploads
ENV DOWNLOADS_DIR=/app/data/downloads

# Install production dependencies only
COPY package*.json ./
RUN npm install --omit=dev --legacy-peer-deps

# Copy built files and runtime assets
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public/policies ./public/policies
COPY scripts/download-mobile-apks.sh ./scripts/download-mobile-apks.sh

# Create non-root user and writable upload directories
RUN apk add --no-cache su-exec curl \
    && addgroup -g 1001 -S nodejs \
    && adduser -S nodejs -u 1001 \
    && mkdir -p /app/uploads/products /app/data/downloads \
    && chown -R nodejs:nodejs /app/uploads /app/data \
    && chmod 755 /app/scripts/download-mobile-apks.sh

# Start as root only long enough to prepare the mounted downloads directory
# and fetch missing APKs. The API process itself runs as unprivileged nodejs.
USER root

EXPOSE 5000

CMD ["sh", "-c", "mkdir -p /app/data/downloads && chown nodejs:nodejs /app/data/downloads && /app/scripts/download-mobile-apks.sh & exec su-exec nodejs node dist/server.js"]
