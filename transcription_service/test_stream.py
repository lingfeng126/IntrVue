import asyncio
import websockets
import sys

async def test():
    uri = "ws://localhost:8000/stream"
    print(f"Connecting to {uri}...")
    async with websockets.connect(uri) as websocket:
        print("Connected to WebSocket")
        
        with open("test_16k.pcm", "rb") as f:
            data = f.read()
            
            # Send in 960 byte chunks (30ms) to simulate real-time
            chunk_size = 960 
            
            total_chunks = len(data) // chunk_size
            print(f"Sending {total_chunks} chunks...")

            for i in range(0, len(data), chunk_size):
                chunk = data[i:i+chunk_size]
                if len(chunk) < chunk_size:
                    # Pad with silence
                    chunk = chunk + b'\x00' * (chunk_size - len(chunk))
                
                await websocket.send(chunk)
                # await asyncio.sleep(0.03) # Simulate real-time (optional, can be faster)
                await asyncio.sleep(0.005) # Speed up a bit for test
            
            print("Audio sent. Sending silence to trigger VAD...")
            
            # Send silence to trigger VAD end-of-speech (need > 500ms)
            silence = b'\x00' * 960 * 30 # ~900ms silence
            for i in range(0, len(silence), chunk_size):
                await websocket.send(silence[i:i+chunk_size])
                await asyncio.sleep(0.005)

            print("Sent audio + silence")
            
            # Wait for response
            try:
                while True:
                    resp = await asyncio.wait_for(websocket.recv(), timeout=10.0)
                    print(f"Received: {resp}")
            except asyncio.TimeoutError:
                print("Timeout waiting for response (or finished)")

if __name__ == "__main__":
    asyncio.get_event_loop().run_until_complete(test())
