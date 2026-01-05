from typing import List, Optional, Literal
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime, timezone
from uuid import uuid4

class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4()))
    role: Literal["system", "user", "assistant"]
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class QuestionAnalysis(BaseModel):
    question: str
    answer_summary: str
    critique: str
    irony_sarcasm: Optional[str] = None
    gold_standard: str
    missing_ingredients: Optional[str] = None

class InterviewReport(BaseModel):
    executive_summary: str
    detailed_analysis: List[QuestionAnalysis]
    strengths: List[str]
    areas_for_improvement: List[str]
    final_verdict: str

class InterviewSessionBase(BaseModel):
    resume_id: str
    job_description: str
    job_title: Optional[str] = None
    language: str = "English"

class InterviewSessionCreate(InterviewSessionBase):
    pass

class InterviewSession(InterviewSessionBase):
    id: str = Field(default_factory=lambda: str(uuid4()))
    status: Literal["created", "in_progress", "completed"] = "created"
    messages: List[Message] = []
    report: Optional[InterviewReport] = None
    is_highlighted: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    model_config = ConfigDict(
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "resume_id": "1234-5678",
                "job_description": "We are looking for a Senior Python Developer...",
                "job_title": "Senior Python Developer",
                "status": "in_progress",
                "is_highlighted": True,
                "messages": [
                    {
                        "role": "assistant",
                        "content": "Hello! I've reviewed your resume. Can you tell me more about your experience with FastAPI?"
                    }
                ]
            }
        }
    )

