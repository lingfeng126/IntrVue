from fastapi import APIRouter, HTTPException, status, UploadFile, File
from typing import List
from app.models.interview import InterviewSession, InterviewSessionCreate
from app.services.interview import InterviewService
from pydantic import BaseModel

router = APIRouter(
    prefix="/interviews",
    tags=["interviews"]
)

class MessageRequest(BaseModel):
    content: str

@router.post("/transcribe", response_model=dict)
async def transcribe_audio(file: UploadFile = File(...)):
    try:
        content = await file.read()
        # Pass filename and content to service
        text = await InterviewService.transcribe_audio((file.filename, content))
        return {"text": text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/", response_model=InterviewSession, status_code=status.HTTP_201_CREATED)
async def create_session(session_create: InterviewSessionCreate):
    try:
        return await InterviewService.create_session(session_create)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{session_id}", response_model=InterviewSession)
async def get_session(session_id: str):
    session = await InterviewService.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    return session

@router.post("/{session_id}/messages", response_model=InterviewSession)
async def add_message(session_id: str, message: MessageRequest):
    session = await InterviewService.add_message(session_id, message.content)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    return session

@router.post("/{session_id}/end", response_model=InterviewSession)
async def end_session(session_id: str):
    session = await InterviewService.end_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    return session

@router.get("/", response_model=List[InterviewSession])
async def get_sessions():
    return await InterviewService.get_user_sessions()

@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_session(session_id: str):
    success = await InterviewService.delete_session(session_id)
    if not success:
        raise HTTPException(status_code=404, detail="Interview session not found")

@router.patch("/{session_id}/highlight", response_model=InterviewSession)
async def toggle_highlight(session_id: str):
    session = await InterviewService.toggle_highlight(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    return session
