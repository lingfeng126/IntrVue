from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime, timezone
from uuid import uuid4

class Experience(BaseModel):
    title: str
    company: str
    start_date: str
    end_date: Optional[str] = None
    description: str

class Education(BaseModel):
    degree: str
    institution: str
    graduation_year: str

class Project(BaseModel):
    name: str
    description: str
    technologies: List[str] = []

class SkillCategory(BaseModel):
    name: str
    skills: List[str]

class ResumeBase(BaseModel):
    title: str = "My Resume" # New field for user-defined title
    full_name: str
    email: str
    phone: Optional[str] = None
    summary: Optional[str] = None
    skills: List[str] = [] # Kept for backward compatibility or flat list
    skill_categories: List[SkillCategory] = [] # New field for categorized skills
    experience: List[Experience] = []
    education: List[Education] = []
    projects: List[Project] = []

class ResumeCreate(ResumeBase):
    pass

class ResumeUpdate(ResumeBase):
    pass

class Resume(ResumeBase):
    id: str = Field(default_factory=lambda: str(uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    model_config = ConfigDict(
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "title": "Backend Developer Resume",
                "full_name": "John Doe",
                "email": "john@example.com",
                "skills": ["Python", "React"],
                "experience": [
                    {
                        "title": "Software Engineer",
                        "company": "Tech Corp",
                        "start_date": "2020-01",
                        "description": "Built cool things."
                    }
                ]
            }
        }
    )

