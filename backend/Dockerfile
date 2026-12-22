# Use official Python slim image
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Build context is the repository root, e.g.:
#   docker build -f backend/Dockerfile .
# Copy requirements first (for Docker layer caching)
COPY backend/requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code and model
COPY backend/ ./backend/

# Copy frontend static files
COPY Frontend/ ./Frontend/

# Expose the port
EXPOSE 8000

# Run the FastAPI app with uvicorn
# Honour $PORT when the host sets one (Railway, Hugging Face Spaces),
# and fall back to 8000 for a plain local `docker run`.
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]

