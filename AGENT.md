# Project Context & Agent Guidelines (AGENT.md)

## 1. Product Overview
**AI Interview Simulator** is a platform designed to help job seekers practice for interviews. It features:
- **Resume Management:** Users input resume data (Skills, Experience, Education) which is stored structurally (no files) and can be rendered via templates.
- **AI Interview Simulator:** An AI-driven chat interface that conducts realistic interviews based on the user's resume and a target job description.

## 2. Tech Stack

### Frontend
- **Framework:** React (Vite)
- **Language:** TypeScript / JavaScript (ES6+)
- **Styling:** Tailwind CSS
- **State Management:** React Context API or Zustand
- **HTTP Client:** Axios or Fetch API

### Backend
- **Framework:** FastAPI
- **Language:** Python 3.10+
- **Database:** MongoDB (using Motor for async access)
- **AI Integration:** OpenAI Compatible API (OpenAI, DeepSeek, etc.)
- **Validation:** Pydantic

## 3. Development Commands

### Frontend (`/frontend`)
- **Install Dependencies:** `npm install`
- **Start Dev Server:** `npm run dev`
- **Build:** `npm run build`
- **Lint:** `npm run lint`

### Backend (`/backend`)
- **Dependency Management:** `uv`
- **Install Dependencies:** `uv sync`
- **Run Server:** `uv run uvicorn app.main:app --reload`
- **Run Tests:** `export PYTHONPATH=$PYTHONPATH:$(pwd) && uv run pytest`



## 4. Coding Conventions

### General
- **Naming:**
  - Variables/Functions: `camelCase` (Frontend), `snake_case` (Backend)
  - Components/Classes: `PascalCase`
  - Constants: `UPPER_SNAKE_CASE`
  - Files:
    - React Components: `PascalCase.tsx` (e.g., `ResumeForm.tsx`)
    - Python Modules: `snake_case.py` (e.g., `resume_service.py`)
- **Comments:** Use meaningful comments for complex logic. Docstrings for functions/classes are encouraged.

### Frontend (React)
- **Component Structure:**
  - One component per file (mostly).
  - Use Functional Components with Hooks.
  - Keep logic separate from UI where possible (custom hooks).
- **Styling:** Use Tailwind utility classes. Avoid inline styles.
- **Imports:** Group imports: 3rd party -> internal components -> styles/assets.

### Backend (Python/FastAPI)
- **Type Hints:** strictly enforce type hints for all function arguments and return values.
- **Pydantic Models:** Use Pydantic models for request/response schemas.
- **Async/Await:** Use `async def` for all route handlers and DB operations.
- **Error Handling:** Use `HTTPException` for API errors.

## 5. Directory Structure
```
/
├── docs/               # Documentation (PRD, Architecture, Conventions)
├── frontend/           # React Application
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Page components
│   │   ├── services/   # API calls
│   │   └── context/    # Global state
├── backend/            # FastAPI Application
│   ├── app/
│   │   ├── models/     # DB & Pydantic models
│   │   ├── routers/    # API routes
│   │   ├── services/   # Business logic
│   │   └── main.py     # App entry point
```

## 6. Agent Operational Guidelines
- **Documentation First:** If requirements change significantly, update `docs/prd.md` or `docs/system_architecture.md` before implementation.
- **Verify Changes:** Always run relevant build/test commands (e.g., `npm run build` or `pytest`) after significant edits.
- **Context Awareness:** Before creating new files, check if similar functionality exists to avoid duplication.
- **Atomic Changes:** Keep tool calls focused. Don't try to refactor the entire codebase in one turn.
