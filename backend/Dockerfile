# Use an official Python runtime as a parent image
FROM python:3.11-slim-bookworm

# Install system dependencies
# Install uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv

# Set the working directory in the container
WORKDIR /app

# Copy the dependency configuration files
COPY pyproject.toml uv.lock ./

# Install dependencies
# Using --system to install into the system python environment
RUN uv sync --frozen --no-cache

# Copy the rest of the application code
COPY . .

# Expose the port the app runs on
EXPOSE 8000

# Command to run the application
# Assumes main.py has `app` object and uses standard uvicorn launch
CMD ["uv", "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
