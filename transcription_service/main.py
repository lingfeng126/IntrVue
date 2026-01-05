from fastapi import FastAPI, UploadFile, File, HTTPException, WebSocket, WebSocketDisconnect
from faster_whisper import WhisperModel
from io import BytesIO
import asyncio
import os
import webrtcvad
import numpy as np
from concurrent.futures import ThreadPoolExecutor

app = FastAPI(title="Transcription Service")

# Global model instance
_whisper_model = None

def get_whisper_model():
    global _whisper_model
    if _whisper_model is None:
        # User requested: Medium model, GPU
        print("Loading Whisper model (medium, cuda)...")
        
        # Check if local model exists (Docker mount)
        # Note: download_model("medium", output_dir="./models") downloads to the directory directly 
        # or into subfolders depending on version. The output said: ".../models"
        # We will try the direct path first.
        model_path_to_use = "medium"
        potential_path = "/app/models"
        
        if os.path.exists(potential_path):
             # Check if it has the config.json or is a parent dir
             if os.path.exists(os.path.join(potential_path, "config.json")):
                 print(f"Found model at {potential_path}")
                 model_path_to_use = potential_path
             else:
                 # Check for subdirectories (huggingface style)
                 # e.g. models--systran--faster-whisper-medium
                 print(f"Checking subdirectories in {potential_path}...")
                 for root, dirs, files in os.walk(potential_path):
                     if "config.json" in files:
                         model_path_to_use = root
                         print(f"Found model at {model_path_to_use}")
                         break

        try:
            _whisper_model = WhisperModel(model_path_to_use, device="cuda", compute_type="float16")
        except Exception as e:
            print(f"Failed to load on cuda, falling back to cpu: {e}")
            _whisper_model = WhisperModel(model_path_to_use, device="cpu", compute_type="int8")
        
        print("Whisper model loaded.")
    return _whisper_model

@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    try:
        content = await file.read()
        
        def _transcribe():
            try:
                model = get_whisper_model()
                audio_file = BytesIO(content)
                segments, info = model.transcribe(audio_file, beam_size=5)
                return " ".join([segment.text for segment in segments]).strip()
            except Exception as e:
                print(f"Transcription Error: {e}")
                raise e

        loop = asyncio.get_event_loop()
        text = await loop.run_in_executor(None, _transcribe)
        return {"text": text}
        
    except Exception as e:
        print(f"Endpoint Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.websocket("/stream")
async def stream_transcribe(websocket: WebSocket):
    await websocket.accept()
    print("WebSocket connection accepted")
    
    # Initialize VAD
    # Level 3 is the most aggressive in filtering out non-speech
    vad = webrtcvad.Vad(3)
    
    # Audio settings
    SAMPLE_RATE = 16000
    FRAME_DURATION_MS = 30
    FRAME_SIZE = int(SAMPLE_RATE * FRAME_DURATION_MS / 1000) * 2 # 16-bit PCM = 2 bytes/sample
    
    # VAD State
    buffer = bytearray()
    audio_buffer = bytearray()
    silence_frames = 0
    
    # Thresholds
    SILENCE_THRESHOLD_MS = 500 # Wait 500ms of silence before segmenting
    SILENCE_FRAMES_THRESHOLD = int(SILENCE_THRESHOLD_MS / FRAME_DURATION_MS)
    
    try:
        while True:
            data = await websocket.receive_bytes()
            buffer.extend(data)
            
            # Process complete frames
            while len(buffer) >= FRAME_SIZE:
                frame = buffer[:FRAME_SIZE]
                buffer = buffer[FRAME_SIZE:]
                
                # Check for speech
                try:
                    is_speech = vad.is_speech(frame, SAMPLE_RATE)
                except Exception as e:
                    print(f"VAD Error: {e}")
                    is_speech = False

                if is_speech:
                    silence_frames = 0
                    audio_buffer.extend(frame)
                else:
                    silence_frames += 1
                    # Only accumulate silence if we have started collecting speech
                    if len(audio_buffer) > 0:
                        audio_buffer.extend(frame)
                
                # Segmentation Logic
                if len(audio_buffer) > 0 and silence_frames > SILENCE_FRAMES_THRESHOLD:
                    # Segment detected!
                    print(f"Segment detected. Length: {len(audio_buffer)} bytes")
                    
                    transcription_data = bytes(audio_buffer)
                    audio_buffer = bytearray() # Reset buffer
                    silence_frames = 0 # Reset silence counter
                    
                    # Transcribe asynchronously
                    def _transcribe_chunk(data):
                        model = get_whisper_model()
                        # Convert raw PCM to float32 array
                        audio_array = np.frombuffer(data, dtype=np.int16).flatten().astype(np.float32) / 32768.0
                        segments, _ = model.transcribe(audio_array, beam_size=5)
                        return " ".join([s.text for s in segments]).strip()

                    loop = asyncio.get_event_loop()
                    text = await loop.run_in_executor(None, _transcribe_chunk, transcription_data)
                    
                    if text:
                        print(f"Transcribed: {text}")
                        await websocket.send_json({"text": text, "type": "segment"})
            
    except WebSocketDisconnect:
        print("WebSocket disconnected")
    except Exception as e:
        print(f"WebSocket Error: {e}")
        await websocket.close()

@app.get("/health")
def health():
    return {"status": "ok"}
