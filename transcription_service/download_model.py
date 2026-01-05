from faster_whisper import download_model
import os

# Download "medium" model to ./models directory
# This will create a structure like ./models/models--systran--faster-whisper-medium
print("Downloading 'medium' model...")
model_path = download_model("medium", output_dir="./models")
print(f"Model downloaded to {model_path}")
