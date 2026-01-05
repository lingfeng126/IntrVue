import httpx
import asyncio
import os

async def test_transcribe():
    url = "http://localhost:8002/transcribe"
    file_path = "/home/lingfeng/hub_repos/sim_itv/backend/debug_audio/20260103_164718_recording.webm"
    
    if not os.path.exists(file_path):
        print(f"File not found: {file_path}")
        return

    print(f"Sending {file_path} to {url}...")
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            with open(file_path, "rb") as f:
                files = {"file": ("audio.webm", f, "audio/webm")}
                response = await client.post(url, files=files)
                print(f"Status Code: {response.status_code}")
                print(f"Response: {response.text}")
        except Exception as e:
            print(f"Request Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_transcribe())
