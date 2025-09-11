# Stage 1: Build the frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend

# Copy package files
COPY trade-ui/package.json trade-ui/package-lock.json ./

# Install dependencies
RUN npm ci

# Copy the frontend source code
COPY trade-ui/ ./

# Build the frontend
RUN npm run build

# Stage 2: Set up the backend and combine with frontend
FROM python:3.12-slim AS final

# Install Node.js for running the frontend
RUN apt-get update && apt-get install -y \
    nodejs \
    npm \
    && rm -rf /var/lib/apt/lists/*

# Set up backend
WORKDIR /app/backend
COPY trade-backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend files
COPY trade-backend/ .

# Set up frontend
WORKDIR /app/frontend
COPY --from=frontend-builder /app/frontend/package.json ./
COPY --from=frontend-builder /app/frontend/package-lock.json ./
COPY --from=frontend-builder /app/frontend/.next ./.next
COPY --from=frontend-builder /app/frontend/next.config.js ./
RUN npm ci --production

# Create start script
WORKDIR /app
COPY start-trading-platform.sh .
RUN chmod +x start-trading-platform.sh

EXPOSE 3000 8000

# Start both services
CMD ["./start-trading-platform.sh"]
