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

# Install production dependencies only
COPY package*.json ./
RUN npm install --omit=dev --legacy-peer-deps

# Copy built files from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public/policies ./public/policies

# Create non-root user and writable upload directories
RUN apk add --no-cache su-exec \
    && addgroup -g 1001 -S nodejs \
    && adduser -S nodejs -u 1001 \
    && mkdir -p /app/uploads/products /app/data/downloads \
    && chown -R nodejs:nodejs /app/uploads /app/data

# Start as root only long enough to prepare the mounted downloads directory.
# The API process itself always runs as the unprivileged nodejs user.
USER root

EXPOSE 5000

CMD ["sh", "-c", "mkdir -p /app/data/downloads && chown nodejs:nodejs /app/data/downloads && exec su-exec nodejs node dist/server.js"]
