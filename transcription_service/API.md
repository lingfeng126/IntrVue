# Transcription Service API

This service provides speech-to-text capabilities using Faster-Whisper, containerized with Docker.

## Prerequisites

- Docker installed
- Python installed (for downloading the model on the host)

## Setup

1. **Download the Model**
   
   The service requires the Whisper model to be available on the host machine to avoid downloading it inside the container (which can be slow or blocked).

   Run the `download_model.py` script to download the "base" model to the `./models` directory:

   ```bash
   # Install dependencies if needed
   pip install faster-whisper

   # Run the download script
   python download_model.py
   ```

2. **Build the Docker Image**

   ```bash
   docker build -t transcription-service .
   ```

3. **Run the Service**

   Mount the downloaded models directory to `/app/models` in the container. Make sure to use the absolute path or `$(pwd)`.

   ```bash
   docker run -d -p 8002:8000 -v $(pwd)/models:/app/models transcription-service
   ```

## Endpoints

### Health Check

- **URL**: `/health`
- **Method**: `GET`
- **Response**: `{"status": "ok"}`

### Transcribe Audio (File Upload)

- **URL**: `/transcribe`
- **Method**: `POST`
- **Body**: `multipart/form-data` with a file field named `file`.
- **Response**: JSON object with the transcribed text.
  ```json
  {
    "text": "Transcribed text goes here..."
  }
  ```

### Transcribe Audio (WebSocket Stream)

- **URL**: `ws://localhost:8002/stream`
- **Protocol**: WebSocket
- **Audio Format**: Raw PCM, 16kHz, 16-bit, Mono.

**Behavior**:
- The client sends raw audio bytes.
- The server uses VAD (Voice Activity Detection) to detect speech segments.
- When a pause (>500ms) is detected, the server transcribes the buffered speech and returns the text.

**Response Format**:
```json
{
  "text": "Segment text...",
  "type": "segment"
}
```

## Example Usage

### CURL (File Upload)

```bash
curl -X POST -F "file=@/path/to/audio.wav" http://localhost:8002/transcribe
```

### Python (WebSocket Stream)

See `test_stream.py` for a full example.

```python
import websockets
import asyncio

async def stream_audio():
    async with websockets.connect("ws://localhost:8002/stream") as ws:
        # Send raw PCM chunks (16kHz, 16-bit mono)
        await ws.send(audio_chunk)
        
        # Receive results
        result = await ws.recv()
        print(result)
```
