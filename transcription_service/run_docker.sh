#!/bin/bash
# Ensure models are downloaded on host
echo "Ensuring models are downloaded..."
uv run python download_model.py

# Build the image
docker build -t transcription-service .

# Stop and remove existing container if it exists
docker stop transcription-service || true
docker rm transcription-service || true

# Run the container with GPU support
# --gpus all: Exposes all GPUs to the container
# -p 8002:8000: Maps host port 8002 to container port 8000
# -v $(pwd)/models:/app/models: Persist models
docker run -d \
  --name transcription-service \
  --gpus all \
  --restart unless-stopped \
  -p 8002:8000 \
  -v $(pwd)/models:/app/models \
  -v $(pwd)/main.py:/app/main.py \
  transcription-service
