import asyncio
import websockets
import pyaudio
import sys
import json

# Audio Configuration
# MUST match the server expectation: 16kHz, 16-bit, Mono
FORMAT = pyaudio.paInt16
CHANNELS = 1
RATE = 16000
CHUNK = 960  # 60ms chunk size (good balance for network latency)

SERVER_URL = "ws://localhost:8002/stream"

async def send_audio(ws, stream):
    """Reads audio from microphone and sends to WebSocket"""
    print("Microphone listening... Press Ctrl+C to stop.")
    try:
        while True:
            data = await asyncio.to_thread(stream.read, CHUNK, exception_on_overflow=False)
            await ws.send(data)
            await asyncio.sleep(0.001) # Yield control
    except Exception as e:
        print(f"Error sending audio: {e}")

async def receive_transcription(ws):
    """Receives transcription results from WebSocket"""
    try:
        while True:
            message = await ws.recv()
            data = json.loads(message)
            if data.get("type") == "segment":
                print(f"\n[Transcribed]: {data['text']}")
    except websockets.exceptions.ConnectionClosed:
        print("Connection closed by server")
    except Exception as e:
        print(f"Error receiving: {e}")

async def main():
    p = pyaudio.PyAudio()

    try:
        # Open microphone stream
        stream = p.open(format=FORMAT,
                        channels=CHANNELS,
                        rate=RATE,
                        input=True,
                        frames_per_buffer=CHUNK)
        
        print(f"Connecting to {SERVER_URL}...")
        
        async with websockets.connect(SERVER_URL) as ws:
            print("Connected! Start speaking...")
            
            # Run send and receive tasks concurrently
            send_task = asyncio.create_task(send_audio(ws, stream))
            recv_task = asyncio.create_task(receive_transcription(ws))
            
            await asyncio.gather(send_task, recv_task)

    except KeyboardInterrupt:
        print("\nStopping...")
    except Exception as e:
        print(f"\nError: {e}")
    finally:
        if 'stream' in locals():
            stream.stop_stream()
            stream.close()
        p.terminate()

if __name__ == "__main__":
    # Check dependencies
    try:
        import pyaudio
        import websockets
    except ImportError:
        print("Missing dependencies. Please run:")
        print("pip install pyaudio websockets")
        if sys.platform == "win32":
             print("Note: On Windows, you might need to install PyAudio from a wheel if pip fails.")
             print("See: https://www.lfd.uci.edu/~gohlke/pythonlibs/#pyaudio")
        sys.exit(1)

    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
