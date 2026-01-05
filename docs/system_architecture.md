# System Architecture

## 1. High-Level Architecture
The system follows a standard client-server architecture with a separate frontend and backend, using MongoDB as the primary data store.

```mermaid
graph TD
    User[User] -->|Interacts| Client[Frontend (React)]
    Client -->|HTTP Requests| API[Backend API (FastAPI)]
    API -->|Read/Write| DB[(MongoDB)]
    API -->|Inference| LLM[LLM Provider (OpenAI Compatible)]
```

## 2. Frontend (React)
- **Framework:** React (Vite)
- **Styling:** Tailwind CSS
- **State Management:** React Context / Zustand (Simple state management)
- **Responsibilities:**
  - Resume Data Entry (Forms)
  - Resume Rendering (Templates)
  - Chat Interface for Interview Simulation
  - API Integration

## 3. Backend (FastAPI)
- **Framework:** FastAPI
- **Language:** Python
- **Database Driver:** Motor (Async MongoDB driver) or Beanie (ODM)
- **Responsibilities:**
  - REST API Endpoints
  - Resume Data Management (CRUD)
  - Interview Session Management
  - Prompt Engineering & LLM Integration
  - Business Logic

## 4. Database (MongoDB)
- **Collections:**
  - `resumes`: Stores structured resume data.
  - `interviews`: Stores interview sessions, messages, and feedback.
  - `users`: (Optional for MVP) User authentication data.

## 5. External Services
- **LLM Provider:** Any OpenAI-compatible API (e.g., OpenAI, DeepSeek, Local LLMs via Ollama/vLLM).
  - Configured via `LLM_API_KEY` and `LLM_BASE_URL` environment variables.

## 6. Directory Structure
```
/
├── docs/               # Documentation
├── frontend/           # React Application
├── backend/            # FastAPI Application
│   ├── app/
│   │   ├── models/     # Pydantic/ODM Models
│   │   ├── routers/    # API Endpoints
│   │   ├── services/   # Business Logic & LLM
│   │   └── main.py     # Entry point
│   ├── tests/
│   └── requirements.txt
└── README.md
```
