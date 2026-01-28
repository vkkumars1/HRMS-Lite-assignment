# Build stage for Frontend
FROM node:18-alpine as frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
# Set API URL to relative path /api so it works on the same domain
ENV VITE_API_URL=/api
RUN npm run build

# Runtime stage for Backend
FROM python:3.9-slim
WORKDIR /app

# Copy backend requirements and install
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt psycopg2-binary

# Copy backend code
COPY backend/ ./backend/

# Copy built frontend assets to the location expected by main.py
# main.py looks for: os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "frontend", "dist"
# structure in container:
# /app
#   /backend
#     /src
#       main.py
#   /frontend
#     /dist

COPY --from=frontend-build /app/frontend/dist ./frontend/dist

# Set working directory to backend so relative imports work if needed, 
# but we run uvicorn from /app usually or adjust pythonpath.
# Actually, main.py uses sys.path.insert(0, os.path.dirname(__file__)) so running from /app/backend is fine too.
WORKDIR /app/backend

# Expose port (Render sets PORT env var)
ENV PORT=8000
EXPOSE $PORT

# Command to run the application
# We run from inside /app/backend to match local dev usage often, or /app
# Let's run from /app/backend
CMD uvicorn src.main:app --host 0.0.0.0 --port $PORT
