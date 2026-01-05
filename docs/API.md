# API Documentation

## Backend Service

The main backend service acts as the gateway for the frontend application, managing sessions, resumes, and proxying transcription requests.

**Base URL**: `/api/v1`

### 📄 Resumes

Manage candidate resumes.

| Method | Endpoint | Description | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/resumes/` | Upload/Create a new resume | `ResumeCreate` JSON | `Resume` Object |
| `GET` | `/resumes/` | List all resumes | - | List of `Resume` |
| `GET` | `/resumes/{resume_id}` | Get a specific resume | - | `Resume` Object |
| `DELETE` | `/resumes/{resume_id}` | Delete a resume | - | 204 No Content |

### 🎤 Interviews

Manage AI interview sessions and interactions.

| Method | Endpoint | Description | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/interviews/` | Start a new interview session | `InterviewSessionCreate` | `InterviewSession` |
| `GET` | `/interviews/` | List user's interview sessions | - | List of `InterviewSession` |
| `GET` | `/interviews/{session_id}` | Retrieve session details | - | `InterviewSession` |
| `POST` | `/interviews/{session_id}/messages` | Send a user message (text) | `{"content": "string"}` | Updated `InterviewSession` |
| `POST` | `/interviews/{session_id}/end` | End the current session | - | Updated `InterviewSession` |
| `DELETE` | `/interviews/{session_id}` | Delete a session | - | 204 No Content |
| `PATCH` | `/interviews/{session_id}/highlight` | Toggle session highlight/star | - | Updated `InterviewSession` |
| `POST` | `/interviews/transcribe` | Transcribe audio (Proxies to Transcription Service) | `multipart/form-data` (`file`) | `{"text": "transcribed text"}` |

---

## 🎧 Transcription Service (Microservice)

A dedicated service for converting audio to text using the `faster-whisper` engine.

### REST Endpoints

| Method | Endpoint | Description | Request | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/transcribe` | Transcribe an audio file (Batch) | `multipart/form-data` (key: `file`) | `{"text": "..."}` |
| `GET` | `/health` | Service health check | - | `{"status": "ok"}` |

### 🔌 WebSocket Streaming

**Endpoint**: `/stream`

Establish a WebSocket connection to stream raw audio for real-time transcription (VAD-enabled).

- **Input**: Binary audio data (Raw PCM, 16kHz, mono, 16-bit).
- **Behavior**:
  - Uses Server-Side VAD (Voice Activity Detection) to segment audio.
  - Transcribes segments upon detecting silence (>500ms).
- **Output (JSON)**:
  ```json
  {
    "text": "Transcribed segment text",
    "type": "segment"
  }
  ```
