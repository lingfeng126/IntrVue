#!/bin/bash
# Ensure CUDA is visible
export CUDA_VISIBLE_DEVICES=0

# Activate virtual environment
source .venv/bin/activate

# Run the server
uv run uvicorn main:app --host 0.0.0.0 --port 8002
