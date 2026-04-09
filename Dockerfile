# Multi-stage Dockerfile for Render.com deployment
# Builds React frontend and serves via FastAPI backend

# Stage 1: Build React frontend with Vite
FROM node:20-alpine AS frontend-build

WORKDIR /app/frontend

# Copy package files
COPY frontend/package*.json ./

# Clean install for production
RUN npm ci --only=production

# Copy source and build
COPY frontend/ ./
RUN npm run build

# Stage 2: Python backend
FROM python:3.12-slim AS backend

# Install curl for healthcheck
RUN apt-get update &amp;&amp; apt-get install -y curl &amp;&amp; rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Backend dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir --upgrade pip &amp;&amp; \
    pip install --no-cache-dir -r requirements.txt

# Copy backend code and frontend build
COPY backend/ ./
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

# Create non-root user
RUN useradd -m appuser &amp;&amp; chown -R appuser:appuser /app
USER appuser

# Expose port (Render auto-injects $PORT)
EXPOSE $PORT

# Healthcheck (optional, checks root endpoint)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:${PORT:-8000}/ || exit 1

# Run FastAPI server (after main.py edit for static)
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]

