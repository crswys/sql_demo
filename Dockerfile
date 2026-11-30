FROM node:20-bookworm-slim

WORKDIR /app

# Install build tools for native addons (better-sqlite3)
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install dependencies and explicitly rebuild better-sqlite3 from source
RUN npm --prefix backend install --include=dev
RUN npm --prefix backend rebuild better-sqlite3 --build-from-source
RUN npm --prefix frontend install --include=dev

# Copy all source files
COPY backend ./backend
COPY frontend ./frontend

# Build backend and frontend
RUN npm --prefix backend run build
RUN npm --prefix frontend run build

# Create data directory with full permissions
RUN mkdir -p /tmp/novatrust-data && chmod 777 /tmp/novatrust-data

ENV NODE_ENV=production
ENV PORT=4000
ENV DB_DIR=/tmp/novatrust-data
ENV PUBLIC_TUNNEL=true

EXPOSE 4000

CMD ["node", "backend/dist/server.js"]
