# Current Features

## 🎯 Core Functionality

### AI Interview Session
- **Interactive Chat Interface**: A seamless chat UI for conducting AI-driven mock interviews.
- **Session Management**: Capability to start, retrieve, and end interview sessions.
- **Feedback Generation**: (UI Ready) functionality to view interview performance reports.

### 🎙️ Voice Interaction
- **High-Quality Audio Recording**:
  - Browser-based recording using `MediaRecorder` API.
  - configured with Echo Cancellation, Noise Suppression, and Auto Gain Control.
  - High bitrate (128kbps) Opus codec for clear audio.
- **Real-time Visualization**:
  - Dynamic audio volume visualizer during recording.
- **Batch Transcription Flow**:
  - "Push-to-talk" style interaction: Click to record, click to stop & send.
  - Audio is automatically uploaded and transcribed upon stopping the recording.

## 🏗️ System Architecture

### Frontend
- Built with **React**, **Vite**, and **Tailwind CSS**.
- **Type-Safe**: Fully typed with TypeScript.
- **Modern UI Components**: Utilizes `shadcn/ui` for a consistent and accessible design system.

### Backend (Main Service)
- **FastAPI**: High-performance async Python web framework.
- **Dependency Management**: Uses `uv` for fast and reliable package management.
- **Proxy Layer**: Forwards transcription requests to the dedicated transcription service.
- **Debug Capabilities**: Automatically saves timestamped audio files for debugging and quality analysis.

### Transcription Service (Microservice)
- **Engine**: Powered by `faster-whisper` (CTranslate2) for state-of-the-art performance.
- **Model**: configured to use the `medium` Whisper model for a balance of speed and high accuracy.
- **GPU Acceleration**:
  - Fully Dockerized with NVIDIA CUDA support (`nvidia-cudnn-cu12`, `nvidia-cublas-cu12`).
  - Optimized Dockerfile with `LD_LIBRARY_PATH` configuration for GPU inference.
- **Efficient Deployment**:
  - **Model Persistence**: Mounts models from the host to prevent re-downloading on container restarts.
  - **Hot Reloading**: Supports mounting source code for rapid development.
